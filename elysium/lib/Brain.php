<?php
	Utils::import("elysium.api.User");
	Utils::import("elysium.api.Application");
	Utils::import("elysium.api.System");

class Brain{

	public static function loadApplication($slug,$id=false,$presetResult=false){
		if($id){
			$result = Database::query("SELECT * FROM applications WHERE id = '".Database::encode($id)."'");
		}else{
			$result = Database::query("SELECT * FROM applications WHERE slug = '".Database::encode($slug)."'");
		}
		$application = Database::compileArray($result);
		
		if(sizeof($application) > 0){			
			$return = array();			
			$return['id'] = $application[0]['id'];
			$return['slug'] = $application[0]['slug'];
			$return['config'] = json_decode($application[0]['config'],true);
			$return['fields'] = json_decode($application[0]['fields'],true);
			$return['templates'] = $application[0]['templates'];
			$return['title'] = $application[0]['title'];
			$return['name'] = $application[0]['name'];

			if(isset($return['config']['merge']) && is_array($return['config']['merge'])) {
				$return['merge'] = $return['config']['merge'];
			}

			if(isset($return['config']['page_size'])) {
				$return['page_size'] = $return['config']['page_size'];
			}
			
			if($application[0]['parent_app'] != 0){
				$parent = Database::query("SELECT * FROM applications WHERE id = '".$application[0]['parent_app']."'");
				$parent = Database::compileArray($parent);	
				
				$return['config'] = json_decode($parent[0]['config'],true);
				$return['fields'] = json_decode($parent[0]['fields'],true);
				$return['templates'] = $parent[0]['templates'];			
			}
				
			if($id == false || $presetResult != false){
					
				if(isset($return['merge'])){					
					$ids = $return['merge'];
				}else{
					$ids = array();
				}	
				array_push($ids, $return['id']);			
				$blurb = 10000000;
				if(isset($return['config']['blurb_size'])){
					$blurb = $return['config']['blurb_size'];	
				}
						
				$pages = Brain::loadPages($slug,$ids,$return['fields'],$blurb,$presetResult,$application[0]['default_sequence'],$return['page_size']);
				$return['listing'] = $pages['listing'];
				$return['records'] = array(
					"count" => $pages['records'],
					"page" => $pages['page'],
					"page_size" => $pages['page_size']
				);
			}
			if(isset($_GET['query'])){
				$return['query'] = $_GET['query'];	
			}
			return $return;			
		}else{
			return false;	
		}
	}
	
	public static function loadPages($slug,$applications=false,$fields=false,$blurb=150,$presetResult=false,$defaultSequence=1, $page_size = false){
		if(!$presetResult){
			if($applications){
				$query = "";
				if(isset($_GET['query'])){
					$match = 'tsdk';
					if(isset($_GET['match'])) {
						$match = $_GET['match'];
					}

					$matches = array(
						"t" => "title",
						"s" => "slug",
						"d" => "data",
						"k" => "keywords"
					);

					$match = str_split($match);
					$matchStrategy = array();
					for($i = 0; $i < sizeof($match); $i ++) {
						if($matches[$match[$i]]) {
							array_push($matchStrategy,$matches[$match[$i]]);
						}
					}

					$matchStrategy = join(",", $matchStrategy);

					if($matchStrategy != "") {
						$query = "AND MATCH (".$matchStrategy.") AGAINST ('".Database::encode($_GET['query'])."*' in boolean mode)";
					}
				}
				
				$apps = "";
				foreach($applications as $key => $value){
					if($apps != ""){
						$apps .= " OR ";	
					}
					$apps .= "application = ".Database::encode($value);
				}
				
				$seq = "DESC";			
				if($defaultSequence == 0){
					$seq = "ASC";	
				}

				$seqField = "SEQUENCE";
				$seqFieldOrder = "ASC";
				if($applications != false && sizeof($applications) > 1) {
					$seqField = "publish_date";
					$seqFieldOrder = $seq;
				}

				$limit = '';
				if(isset($page_size) && $page_size !== null) {
					$page = 1;
					if(isset($_GET['page'])){
						$page = Database::encode($_GET['page']);
					}
					$limit = ' LIMIT '.$page_size.' OFFSET '. (($page_size) * ($page-1));
				}

				$records = Database::query("SELECT id FROM pages WHERE published = 1 AND (".$apps.") ".$query);
				$records = Database::compileArray($records);
				$records = sizeof($records);
				
				$result = Database::query("SELECT * FROM pages WHERE published = 1 AND (".$apps.") ".$query." ORDER BY ".$seqField." ".$seqFieldOrder.", ID ".$seq.$limit);

			}else{		
				$result = Database::query("SELECT * FROM pages WHERE slug = '".Database::encode($slug)."' LIMIT 1");
			}
			$return = array();
			$data = Database::compileArray($result);
		}else{
			$data = $presetResult;		
		}
		
		$summary = new SummaryHelper();
		
		for($i = 0;$i<sizeof($data);$i++){
			$temp = array();
			$temp['id'] = $data[$i]['id'];
			$temp['slug'] = $data[$i]['slug'];
			$temp['data'] = json_decode($data[$i]['data'],true);
			$temp['title'] = $data[$i]['title'];

			if(isset($_GET['rev'])) {
				$rev = Database::query("SELECT * FROM pages_history WHERE id = '".Database::encode($_GET['rev'])."' AND pid = '".$data[$i]['id']."' LIMIT 1");
				$rev = Database::compileArray($rev);
				if(isset($rev[0])) {
					$temp['data'] = json_decode($rev[0]['data'],true);
					$temp['title'] = $rev[0]['title'];
				}

			}
			
					
			foreach($temp['data'] as $key => $value){
				if($fields[$key] == "StaticText" || $fields[$key] == "RichText" || $fields[$key] == "SimpleText"){
					$words = array();
					if(isset($_GET['query'])){
						$words = explode(" ",$_GET['query']);
					}	
					
					$temp['data'][$key] = $summary->excerpt(strip_tags($temp['data'][$key]),$words,$blurb);
					
					if(isset($_GET['query'])){
					
						for($j=0;$j<sizeof($words);$j++){							
							$temp['data'][$key] = str_replace($words[$j],"<strong>".$words[$j]."</strong>",$temp['data'][$key]);
						}
					}
				}
			}
			
			
			$temp['publish_date'] = $data[$i]['publish_date'];
			$temp['last_update'] = $data[$i]['last_update'];
			$temp['published'] = $data[$i]['published'];
			$temp['keywords'] = json_decode($data[$i]['keywords'],true);
			$temp['application'] = $data[$i]['application'];
			$temp['permission'] = 1;
			if(!$applications){
				$temp['application'] = Brain::loadApplication($slug,$data[$i]['application']);
			}

			if($temp['published'] !== 1) {
				$app = new Application();

				if(!$app->canEditApp(array("target"=>$temp['application']['id']))) {
					$temp['permission'] = 0;
				}
			}
			
			
			$return[] = $temp;
		}

		return array("listing" => $return, "records" => $records, "page" => $page, "page_size" => $page_size);
	}
	
	public static function compileURLList(){
		$list = array();
		$result = Database::query("SELECT * FROM applications");		
		$application = Database::compileArray($result);
		
		foreach($application as $key => $value){
			$list[] = array(
				"slug" => $value['slug'],
				"title" => $value['title'],
				"freq" => "daily"				
			);	
		}
		
		$result = Database::query("SELECT * FROM pages WHERE published = 1");		
		$application = Database::compileArray($result);
		
		foreach($application as $key => $value){
			$list[] = array(
				"slug" => $value['slug'],
				"title" => $value['title'],
				"freq" => "monthly"				
			);	
		}		
		
		return $list;
	}	
	
	public static function getSubAppPages($app,$parent){
		$result = Database::query("SELECT * FROM pages WHERE published = 1 AND application = '".$app."' AND parent = '".$parent."' ORDER BY SEQUENCE ASC, ID DESC");
		$data = array();		
		$data['return'] = array(Brain::loadApplication("",$app,Database::compileArray($result)));	
		return $data;		
	}
	
	public static function getConfig($target){
		$result = Database::query("SELECT * FROM config WHERE setting = '".$target."' LIMIT 1");		
		$application = Database::compileArray($result);		
		return $application[0]['value'];
	}	
}


?>