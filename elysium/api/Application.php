<?php

class Application{	

	// Only returns title, id, parent, and app ids.
	private function microGetPage($target) {
		$page = Database::query("SELECT id,parent,application,title FROM pages WHERE id='".$target."' LIMIT 1");
		$page = Database::compileArray($page);	
		return $page[0];
	}

	/*
	Structure:

	No Parent: {application}/{page}
	Parent: {application}-{parentApplication}-{parentPage}/{page}
	Parent of Parent: {application}-{parentApplication}-{parentOfPagePage}-{parentPage}/{page}

	*/
	private function getAdminUrl($target) {
		$page = self::microGetPage($target);

		if(intval($page['parent']) !== 0) {
			$parent = self::microGetPage($page['parent']);

			$subParent = "";
			if($parent['parent'] !== 0) {
				$subParent = "-". $parent['parent'];
			}

			return $page['application'] ."-" . $parent['application'] . $subParent . "-" . $page['parent'] . "/" . $page['id'];

		} else {
			return $page['application'] . "/" . $page['id'];
		}
	}

	/* Returns the current db size in mb */
	public function getDbInfo($params) {
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){
				$data = Database::query("SELECT table_schema ".Database::getName().",
		        ROUND(SUM(data_length + index_length) / 1024 / 1024, 1) 'size'
				FROM information_schema.tables 
				GROUP BY table_schema;");
				$data = Database::compileArray($data);
				return $data;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}	

	public function getUploadInfo($params) {
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){
				$size = 0;
				$directory = $params['directory'];
				if (!file_exists($directory)) {
					return 0;
				}
			    $size = 0;
			    foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory)) as $file){
			        $size += $file->getSize();
			    }

			    $mod = 1024;
			    $units = explode(' ','b kb mb gb tb pb');
			    for ($i = 0; $size > $mod; $i++) {
			        $size /= $mod;
			    }
			    return round($size, 2) . $units[$i];
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}	

	public function getInstallInfo($params) {
		return array(
			"database" => self::getDbInfo($params),
			"images" =>  self::getUploadInfo(array("directory" => "../images/uploads")),
			"cache" =>  self::getUploadInfo(array("directory" => "../images/cache"))
		);
	}

	public function makePageCrumbs($params) {
		$crumbs = array();
		$parent = intval($params['target']);
		
		while($parent && count($crumbs) < 10) {
			$p = self::microGetPage($parent);
			$parent = intval($p['parent']);
			array_push($crumbs,array(
				"url"=>self::getAdminUrl($p['id']),
				"id"=> intval($p['id']),
				"title"=> $p['title'],
				"application"=> intval($p['application']),
				"parent"=>$parent
			));		
		}

		return array_reverse($crumbs);
	}
	
	public function getListing($params){
			$sub = "";
			if(isset($params['sub']) && isset($params['sub']) != "0" && isset($params['sub']) != ""){
				$sub = "AND parent = '".$params['sub']."'";
			}
			$app = self::getApp(array("target"=>$params['target']));	
			
			$order = "DESC";
			if($app['default_sequence'] == 0){
				$order = "ASC";	
			}
			
			if($app['parent_app'] != 0){
				$parent = self::getApp(array("target"=>$app['parent_app']));	
			};
			
			$data = Database::query("SELECT * FROM pages WHERE application = '".$params['target']."' ".$sub." ORDER BY SEQUENCE ASC, ID ".$order);
			$data = Database::compileArray($data);					
			
			$user = new User();
			$perms = $user->getPermissions(array("username"=>$_SESSION['username']));
			$publish = false;
			
			if($perms['admin'] == true || $perms['applications'][$params['target']] == "publish"){
				$publish = true;
			}	
			$app = self::getApp($params);
			$thumb = "";		
			
			$moveDest = array();
			
			$parent = $params['target'];	
			if($app['parent_app'] != 0){				
				$parent = $app['parent_app'];
			}
			
			$children = Database::query("SELECT name,id,parent_app FROM applications WHERE parent_app = ".intval($parent)." OR id = ".intval($parent)." ORDER BY name ASC, id DESC");
			$children = Database::compileArray($children);				
			
			
			for($i = 0;$i < sizeof($children);$i++){
				if(intval($children[$i]['id']) != intval($params['target'])){
					array_push($moveDest,array("name"=>$children[$i]['name'],"id"=>intval($children[$i]['id'])));
				}
			}
						
			$return = array("app"=>$app,"listing"=>array(),"publish"=>$publish,"move_destinations"=>$moveDest);			
			for($i = 0;$i < sizeof($data);$i ++){
				$r = array(
					"id" => intval($data[$i]['id']),
					"title" => $data[$i]['title'],
					"sequence" => intval($data[$i]['sequence']),
					"publish_date" => intval($data[$i]['publish_date']),
					"thumb" => self::getThumb($app, json_decode($data[$i]['data'],true))
				);
				if($app['page_slugs']){
					$r['slug'] = $data[$i]['slug'];
				}
				array_push($return['listing'],$r);	
				
			}			
			return $return;		
	}

	private function getThumb($app, $pageContent) {
		$thumb = "";
		if(isset($app['fields']) && $app['fields'] != ""){
			foreach($app['fields'] as $key => $value){
				if($value['type'] == "ImageUploader"){
					$thumb = $key;
					break;
				}
				if($value['type'] == "ImageGallery"){
					$thumb = $key;
					$gallery = true;
					break;	
				}
			}
		}

		$t = "";	
		if($thumb != ""){
			if($pageContent[$thumb]){
				$t = $pageContent[$thumb]; 
			}
		}
		
		if($gallery){					
			$t = $t[0];
		}	

		return $t;
	}
	
	public function getPage($params){
			$data = Database::query("SELECT * FROM pages WHERE id = '".$params['target']."' LIMIT 1");
			$data = Database::compileArray($data);			
			$return = array (
				"id"=>intval($data[0]['id']),
				"slug"=>$data[0]['slug'],
				"content"=>json_decode($data[0]['data'],true),
				"title"=>$data[0]['title'],
				"publish_date"=>intval($data[0]['publish_date']),
				"last_update"=>intval($data[0]['last_update']),
				"published"=>intval($data[0]['published']),
				"application"=>intval($data[0]['application']),
				"keywords"=>json_decode($data[0]['keywords'],true),
				"sequence"=>intval($data[0]['sequence']),
				"parent"=>intval($data[0]['parent']),
				"admin"=>self::getAdminUrl($data[0]['id']),
			);			
			return $return;		 
	}

	public function getPageSlug($params){
		$slug = "";
		$target = $params['target'];
		$count = 0;
		while($slug == "") {
		 	$data = self::getPage(array('target' => $target));
		 	if($data['parent'] === 0) {
		 		$slug = $data['slug'];
		 	}
		 	$target = $data['parent'];
		 	$count ++;
		 	if($count > 100) {
		 		break;
		 	}
		}
		return $slug;
	}
	
	public function getParentApps($params){
		$data = Database::query("SELECT * FROM applications WHERE parent_app = 0 ORDER BY name ASC, ID DESC");
		$data = Database::compileArray($data);
		return $data;	
	}
	
	public function getApp($params){
		$data = Database::query("SELECT * FROM applications WHERE ID = '".$params['target']."' LIMIT 1");
		$data = Database::compileArray($data);
		
		$user = new User();
		$perms = $user->getPermissions(array("username"=>$_SESSION['username']));
		$publish = false;
	
		if($perms['admin'] == true || $perms['applications'][$params['target']] == "publish"){
			$publish = true;
		}	
		
		$return = array(
			"id"=>intval($data[0]['id']),
			"slug"=>$data[0]['slug'],
			"config"=>json_decode($data[0]['config'],true),
			"templates"=>$data[0]['templates'],
			"title"=>$data[0]['title'],
			"name"=>$data[0]['name'],
			"page_slugs"=>$data[0]['page_slugs'] ? true : false,
			"publish"=>$publish,
			"sub"=>$data[0]['sub'],
			"default_sequence"=>$data[0]['default_sequence']
		);	
		
		if($data[0]['parent_app'] == 0){
			$return['fields'] = json_decode($data[0]['fields'],true);
		}else{
			$return['parent_app'] = $data[0]['parent_app'];
			$parent = self::getApp(array("target"=>$return['parent_app']));
			$return['config'] = 	$parent['config'];
			$return['templates'] = $parent['templates'];
			$return['fields'] = $parent['fields'];
			$return['page_slugs'] = $parent['page_slugs'];
		}
			
		return $return;
	}
		
	public function setSequence($params){	
		$data = Database::query("SELECT parent FROM pages WHERE id = '".$params['pages'][0]."' LIMIT 1");
		$parent = Database::compileArray($data);
		if(self::canEditApp(array("target"=>$params['app'])) || self::canEditApp(array("target"=>$parent))){				
			$data = $params['pages'];	
			$query = "";
			for($i = 0;$i<sizeof($data);$i ++){
				//Database::query("UPDATE pages SET sequence = ".($i+1)." WHERE application = ".intval($params['app'])." AND id = ".intval($data[$i]));
				if($i != 0) {
					$query .= ",";
				}
				$query .= "(".intval($data[$i]).",".($i+1).")";

			}
			$query = "
			INSERT INTO pages
			(id, sequence) 
			VALUES 
			".$query."
			ON DUPLICATE KEY UPDATE 
			sequence = VALUES(sequence);
			";

			Database::query($query);

			self::clearCloudFlare(array( "slug" => self::getPageSlug( array( "target" => intval($params['pages'][0]) ) )));
			
			return true;
		}else{
			JAPI::error(E_NOT_ALLOWED);	
		}		
	}	
	
	private function solidifySequence($params){
		$listing = self::getListing(array("target"=>$params['target']));

		if(sizeof($listing['listing']) == 0) {
			return;	
		}
		
		$sequence = array();
		for($i = 0;$i<sizeof($listing['listing']);$i++){
			array_push($sequence,$listing['listing'][$i]['id']);	
		}
	
		return self::setSequence(array("pages"=>$sequence,"app"=>$params['target']));	
	}
	
	public function setPublished($params){
		if(self::canPublishApp(array("target"=>$params['app'])) || self::canPublishApp(array("target"=>$params['parent']))){
			$data = json_decode($params['pages'],true);		
			
			$time = time();
			if(intval($params['target']) == 0){
				$time = 0;
			}
						
			Database::query("UPDATE pages SET publish_date = ".$time.", published = ".intval($params['target'])." WHERE application = ".intval($params['app'])." AND id = ".intval($params['page']));			
			self::clearCloudFlare(array( "slug" => self::getPageSlug( array( "target" => intval($params['page']) ) )));
			self::setPageUpdated(array("target"=>$params['page']));
			return true;
		}else{
			JAPI::error(E_NOT_ALLOWED);	
		}			
	}
	
	public function deletePage($params){
		if(JAPI::requiredParams(array("page","app"))){
			if(self::canPublishApp(array("target"=>$params['app']))){
				self::clearCloudFlare(array( "slug" => self::getPageSlug( array( "target" => $params['page'] ) )));
				Database::query("DELETE FROM pages WHERE id = ".intval($params['page'])." AND application = ".intval($params['app']));
				return true;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}
	}
	
	private function setPageUpdated($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			Database::query("UPDATE pages SET last_update = ".time()." WHERE id = ".$params['target']);
			return true;
		}
		return JAPI::error(E_NOT_ALLOWED);	
	}
	
	private function canEditApp($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			$perm = $user->getPermission(array("application"=>$params['target']));
			if($perm == "edit" || $perm == "publish" || $user->isAdmin(array())){
				return true;	
			}
		}		
		return false;
	}
	
	private function canPublishApp($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			$perm = $user->getPermission(array("application"=>$params['target']));
			if($perm == "publish" || $user->isAdmin(array())){
				return true;	
			}
		}		
		return false;
	}
	
	public function getApps($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){
				$data = Database::query("SELECT * FROM applications ORDER BY NAME DESC");
				$data = Database::compileArray($data);			
				$return = array();			
				for($i = 0;$i < sizeof($data);$i ++){
					array_push($return, array(
						"name"=>$data[$i]['name'],						
						"id"=>$data[$i]['id'],
						"slug"=>$data[$i]['slug'],
						"sub"=>$data[$i]['sub'],
						"parent_app"=>$data[$i]['parent_app']
					));
				}
				return $return;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function getSubApps($params){
		$data = self::getApps(array());
		if($data){
			$return = array();
			for($i = 0;$i < sizeof($data);$i ++){
				if($data[$i]['sub'] == "1"){
					array_push($return,$data[$i]);
				}
			}
			return $return;
		}
	}
	
	public function deleteApp($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){
				$data = Database::query("DELETE FROM applications WHERE id = ".$params['id']);
				$data = Database::query("DELETE FROM pages WHERE application = ".$params['id']);
				return true;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function editApp($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){				
				$data = Database::query("SELECT * FROM applications WHERE name='".$params['name']."' AND id != '".$params['id']."'");
				$data = Database::compileArray($data);	
				if(sizeof($data)>0){
					JAPI::error(E_DUPLICATE_ENTRY);
					return false;
				}
				if(!isset($params['parentApp'])){
					$path = explode("/",$params['templates']);				
					if(substr($params['templates'],0,1) == "/" || !ctype_alnum(str_replace("-","",str_replace("_","",str_replace("/","",$params['templates']))))){
						JAPI::error(E_INVALID_TEMPLATES);
						return false;	
					}
					for($i = 0;$i<sizeof($path);$i++){
						if($path[$i] == "listing" || $path[$i] == "page"){
							JAPI::error(E_INVALID_TEMPLATES);
							return false;	
						}
					}
				}
				if($params['id'] == ""){
					Database::query("INSERT INTO applications (slug,config,fields,templates,title,name) VALUES ('','{}','','','','')");
					$id = Database::insertId();	
				}else{
					$id = $params['id'];	
					
				}
				
				self::solidifySequence(array("target"=>$id));
				
				$data = Database::query("SELECT * FROM applications WHERE id = '".$id."'");
				$data = Database::compileArray($data);	
				$config = json_decode($data[0]['config'],true);
				$config['blurb_size'] = $params['blurb'];
				
				if(isset($params['fields'])){
					$fields =  $params['fields'];
					$bpath = "../templates/applications/";							
						
					if (!file_exists($bpath.$params['templates'])) {
						mkdir($bpath.$params['templates'], 0777, true);
						mkdir($bpath.$params['templates']."/listing", 0777, true);
						mkdir($bpath.$params['templates']."/page", 0777, true);					
						file_put_contents($bpath.$params['templates']."/listing/listing.html", '{[title]} {[content]}');						
						$f = "{[title]} {[publish_date]}";
						
							foreach($fields as $key => $value){
								$f .= " {[".$key."]}";	
							}						
						
						file_put_contents($bpath.$params['templates']."/page/page.html", $f);
						file_put_contents($bpath.$params['templates']."/listing/listing_item.html", $f);
						file_put_contents($bpath.$params['templates']."/page/head.html", "");
						file_put_contents($bpath.$params['templates']."/listing/head.html", "");
					}					
				
					foreach($fields as $key => $value){
						if($value['type'] == "ImageGallery"){
							if (!file_exists('$bpath'.$params['templates']."/listing/gallery_item.html")) {
								file_put_contents($bpath.$params['templates']."/listing/gallery_item.html", '{[content]}');	
							}
							if (!file_exists($bpath.$params['templates']."/page/gallery_item.html")) {
								file_put_contents($bpath.$params['templates']."/page/gallery_item.html", '{[content]}');	
							}
							break;	
						}
					}
				}
					
				if(isset($params['parentApp'])){
						Database::query("UPDATE applications SET					
						slug = '".$params['slug']."',
						config = '".json_encode($config)."',
						parent_app = '".$params['parentApp']."',
						templates = '".$params['templates']."',
						title = '".$params['title']."',
						name = '".$params['name']."',
						page_slugs = ".($params['pageSlugs'] ? 1 : 0).",
						sub = ".$params['sub'].",
						default_sequence = '".$params['defaultSequence']."'
						
						WHERE id = ".$id);							
				}else{
					Database::query("UPDATE applications SET					
						slug = '".$params['slug']."',
						config = '".json_encode($config)."',
						fields = '".json_encode($fields)."',
						templates = '".$params['templates']."',
						parent_app = '0',
						title = '".$params['title']."',
						name = '".$params['name']."',
						page_slugs = ".($params['pageSlugs'] ? 1 : 0).",
						sub = ".$params['sub'].",
						default_sequence = '".$params['defaultSequence']."'
						
						WHERE id = ".$id);						
				}
				
				return $id;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function getEditableApps($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){
				$query = "1=1";
			}else{
				$perms = $user->getPermissions(array("username"=>$_SESSION['username']));
				
				$query = "";
				foreach($perms['applications'] as $key => $value){
					if($value != "none"){
						if($query != ""){
							$query .= " OR ";	
						}
						$query .= "id = ".$key;
					}
				}
				if($query == ""){
					return array();	
				}
			}			
			$data = Database::query("SELECT * FROM applications WHERE (".$query.") AND sub = 0 ORDER BY NAME DESC");
			$data = Database::compileArray($data);	
			
			$return = array();
			for($i = 0;$i < sizeof($data);$i++){				
				array_push($return,array(
					"id" => $data[$i]['id'],
					"name" => $data[$i]['name'],
					"parent" => $data[$i]['parent_app']
				));
			}			
			return $return;
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function validateSlug($params){		
		$test = $params['slug'];
		if(substr($test,0,1) == "/"){
			JAPI::error(E_INVALID_SLUG);	
			return false;
		}
		$test = str_replace(array("-","_","/"),array("","",""),$test);
		if(!ctype_alnum($test) || substr($params['slug'], -1) == "/"){
			if($params['slug'] != ""){
				JAPI::error(E_INVALID_SLUG);	
				return false;
			}
		}
		$invalids = array("elysium","templates","downloads","images","robots.txt","json","rss","sitemap.xml","null","admin");

		foreach($invalids as $key => $value){				
			if(substr($params['slug'],0,strlen($value)) == $value){
				JAPI::error(E_RESERVED_SLUG);	
				return false;
			}
		}
		
		if(isset($params['app'])){
			$app = "id != ".$params['app']." AND ";	
		}else{
			$app = "";
		}
		
		$data = Database::query("SELECT * FROM applications WHERE ".$app." slug = '".$params['slug']."'");
		$data = Database::compileArray($data);	
		if(sizeof($data) > 0){
			JAPI::error(E_SLUG_TAKEN);	
			return false;
		}
		
		if(isset($params['page'])){
			$page = "id != ".$params['page']." AND ";	
		}else{
			$page = "";
		}
				
		$data = Database::query("SELECT * FROM pages WHERE ".$page." slug = '".$params['slug']."'");
		$data = Database::compileArray($data);	
		if(sizeof($data) > 0){
			JAPI::error(E_SLUG_TAKEN);	
			return false;
		}			
		return true;	
	}	
	
	public function savePage($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			$perms = $user->getPermissions(array("username"=>$_SESSION['username']));
			
			$appId = $params['app'];
			if(isset($params['parent'])){
				$p = self::getPage(array("target"=>$params['parent']));
				$appId = $p['application'];
			}
			
			if($perms['admin'] == true || $perms['applications'][$appId] == "publish" || $perms['applications'][$appId] == "edit"){		
				
				$page = self::getPage(array("target"=>$params['id']));
				if(isset($params['app'])){
					$app = self::getApp(array("target"=>$params['app']));	
				}else{
					$app = self::getApp(array("target"=>$page['application']));	
				}
				
				if($page['published'] != 0){
					if($perms['admin'] == true || $perms['applications'][$appId] == "publish"){}else{
						JAPI::error(E_NOT_ALLOWED);	
						return;
					}
				}
			
				if($app['page_slugs'] && self::validateSlug(array("slug"=>$params['slug'],"page"=>intval($params['id'])))){
					$slug = $params['slug'];
				}else if(!$app['page_slugs'] || isset($params['parent'])){
					$slug = "null";	
				}
				
				if($params['autosave'] === true){
					$table = "pages_history";
					$pid = $params['id'];
					$params['id'] = "";
				}else{
					$table = "pages";
				}
					
				if(isset($slug) || $params['autosave'] === true){			
					if($params['id'] == ""){
						
						$seq = 0;
						if($app['default_sequence'] == 0){
							$seq = 999999;
						}
						
						Database::query("INSERT INTO ".$table." (slug,data,title,publish_date,last_update,published,keywords,application,sequence) VALUES ('','','',0,0,0,'',".$params['app'].",".$seq.")");
						$params['id'] = Database::insertId();
						
						if($params['autosave'] != true) {
							$historyParams = $params;
							$historyParams['autosave'] = true;
							self::savePage($historyParams);	
						}
					}
					
					if(!isset($pid)){
						if(isset($params['published']) && $params['published'] != $page['published']){						
							self::setPublished(array("page"=>$params['id'],"app"=>$params['app'],"target"=>$params['published']));
						}
					}
					
					$parent = "";
					if(isset($params['parent'])){
						$parent = "parent = '".$params['parent']."',";
					}
					
					if(isset($pid)){
						$pidq = "pid = '".$pid."',";	
						$auto = 1;
						if($params['auto'] !== true){
							$auto = 0;	
						}
						$auto = "auto = ".$auto.",";
						$username = "username = '".$_SESSION['username']."',";
						
						$data = Database::query("SELECT * FROM pages_history WHERE pid='".$pid."' AND auto = 1 ORDER BY id DESC LIMIT 9");
						$data = Database::compileArray($data);			
						if(sizeof($data) === 9){			
							Database::query("DELETE FROM pages_history WHERE id < ".$data[sizeof($data)-1]['id']." AND pid = ".$pid." AND auto = 1");
						}
						
						$data = Database::query("SELECT * FROM pages_history WHERE pid='".$pid."' AND auto = 0 ORDER BY id DESC LIMIT 49");
						$data = Database::compileArray($data);			
						if(sizeof($data) === 49){			
							Database::query("DELETE FROM pages_history WHERE id < ".$data[sizeof($data)-1]['id']." AND pid = ".$pid." AND auto = 0");	
						}
					}else{						
						$username = "";
						$auto = "";
						$pidq = "";	
					}
					
					$keywords = isset($params['fields']['keywords']) ? $params['fields']['keywords'] : "";
												
					Database::query("UPDATE ".$table." SET					
					slug = '".$slug."',
					data = '".JAPI::cleanData(json_encode($params['fields']))."',
					title = '".Database::encode($params['title'])."',
					last_update = '".time()."',					
					".$parent."	
					".$pidq."
					".$auto."
					".$username."
					keywords = '".$keywords."'				
					WHERE id = ".intval($params['id'])." AND application = ".intval($params['app']));	
					
					if($parent != "") {
						$slug = self::getPage(array("target"=>$params['parent']))['slug'];
					}

					self::clearCloudFlare(array('slug' => $slug));
									
					if(isset($pid)){
						return $pid;
					}
					return intval($params['id']);
				}								
			}else{
				JAPI::error(E_NOT_ALLOWED);	
				return ;
			}		
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function getHistory($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			$perms = $user->getPermissions(array("username"=>$_SESSION['username']));			
			if($perms['admin'] == true || $perms['applications'][$params['app']] == "publish" || $perms['applications'][$params['app']] == "edit"){				
				$data = Database::query("SELECT * FROM pages_history WHERE auto = '0' AND pid='".$params['target']."' ORDER BY last_update DESC");
				$data = Database::compileArray($data);
				$return = array();
				for($i = 0;$i<sizeof($data);$i++){
					array_push($return,array("id"=>$data[$i]['id'],"time"=>$data[$i]['last_update'],"auto"=>$data[$i]['auto'],"username"=>$data[$i]['username']));
				}
				
				return $return;			
			}else{
				JAPI::error(E_NOT_ALLOWED);	
				return ;
			}		
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}

	/** 
	deleted: If set to true this method will only return deleted pages
	max: defaults to 60, set the maximum history records to return. Note this is number of records to search through, not necessarily return.
	application: defaults to empty string, if set filters the results to only include results of a given application.
	**/
	public function getRecent($params){
		$user = new User();
		if($user->isLoggedIn(array())){
				$max = isset($params['max']) ? intval($params['max']) : 30;
				$application = isset($params['application']) ? "AND application='".$params['application']."'" : "";

				$data = Database::query("SELECT * FROM pages_history WHERE username = '".$_SESSION['username']."' ".$application." ORDER BY last_update DESC LIMIT ".$max);

				$data = Database::compileArray($data);
				$return = array();
				for($i = 0;$i<sizeof($data);$i++){
					$parent = 0;
					
					// If the page has a parent, grab it.
					if($data[$i]['parent'] != 0) {
						$parent = self::getPage(array("target"=>$data[$i]['parent']));
					}

					$page = self::getPage(array("target"=>$data[$i]['pid']));

					// Filter accordingly depending on deleted status
					$match = 0;
					if(isset($params['deleted']) && $page['id'] === 0) {
						$match = 1;
					} else if (!isset($params['deleted']) && $page['id'] !== 0) {
						$match = 1;
					}

					//If the parent has been deleted, don't show the child
					if(isset($parent) && $parent['id'] === 0){
						$match = 0;
					}

					$app = self::getApp(array("target"=>$page['application']));

					if($match) {
						array_push($return,
							array(
								"id"=>$data[$i]['id'],
								"time"=>$data[$i]['last_update'],
								"title"=>$data[$i]['title'],
								"auto"=>$data[$i]['auto'],
								"application"=>$data[$i]['application'],
								"username"=>$data[$i]['username'],
								"pid"=>$data[$i]['pid'],
								"page"=>$page,
								"parent"=> $parent,
								"thumb"=> self::getThumb($app, $page['content']),
								"admin"=> self::getAdminUrl($data[$i]['pid']),
							)							
						);
					}
				}
				return $return;				
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function restoreHistory($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			$perms = $user->getPermissions(array("username"=>$_SESSION['username']));			
			if($perms['admin'] == true || $perms['applications'][$params['app']] == "publish" || $perms['applications'][$params['app']] == "edit"){				
				
				$data = Database::query("SELECT * FROM pages_history WHERE id='".$params['target']."' LIMIT 1");
				$data = Database::compileArray($data);
				
				Database::query("UPDATE pages SET	
					data = '".Database::encode($data[0]['data'])."',
					title = '".Database::encode($data[0]['title'])."'
								
					WHERE id = ".intval($data[0]['pid']));	
				
				self::clearCloudFlare(array( "slug" => self::getPageSlug( array( "target" => intval($data[0]['pid']) ) )));
			
			}else{
				JAPI::error(E_NOT_ALLOWED);	
				return ;
			}		
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function movePage($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			$perms = $user->getPermissions(array("username"=>$_SESSION['username']));
			
			if($perms['admin'] == true || $perms['applications'][$params['app']] == "publish" || $perms['applications'][$params['app']] == "edit"){		
							
					
					Database::query("UPDATE pages SET					
					application = '".intval($params['destination'])."',
					sequence = 0			
					WHERE id = ".intval($params['id']));
					self::clearCloudFlare();		
					return intval($params['id']);
				
								
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}		
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}

	public function clearCloudFlare($params){
		$auth = self::getCloudFlareAuth();
		if(!$auth) {
			return false;
		}

		$ch = curl_init();
		curl_setopt($ch, CURLOPT_URL,"https://api.cloudflare.com/client/v4/zones/".self::getCloudFlareZoneId($auth)."/purge_cache");
		curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
		curl_setopt($ch, CURLOPT_POST, 1);
		curl_setopt($ch, CURLOPT_HTTPHEADER, array(
			'Content-Type: application/json',
		    'X-Auth-Email: '.$auth['email'],
		    'X-Auth-Key: '.$auth['key']
		));

		if(isset($params) && isset($params['slug'])) {
			$url = $_SERVER['HTTP_X_FORWARDED_PROTO'] . "://" . $_SERVER['HTTP_HOST'];
			$slug = explode("/",$params['slug']);
			$list = array();
			for($i = 0; $i < sizeof($slug); $i++){
				if($slug[$i] !== ""){
					$url .= "/" . $slug[$i];
				}
				array_push($list, $url);
			}
			curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(array('files' => $list)));
		} else {
			curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(array('purge_everything' => true)));
		}
		$server_output = json_decode(curl_exec($ch),true);
		curl_close ($ch);
		return $server_output;
	}

	private function getCloudFlareAuth(){
		$data = Database::query("SELECT * FROM config WHERE setting = 'cloudflare'");
		$data = Database::compileArray($data);
		$key = $data[0]['value'];
		$data = Database::query("SELECT * FROM config WHERE setting = 'cloudflare_email'");
		$data = Database::compileArray($data);
		$email = $data[0]['value'];
		if($key == "" || $email == "") {
			return false;
		}
		return array( 'email' => $email, 'key' => $key);
	}

	private function getCloudFlareZoneId($auth){
		$ch = curl_init();
		curl_setopt($ch, CURLOPT_URL,"https://api.cloudflare.com/client/v4/zones");
		curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
		curl_setopt($ch, CURLOPT_HTTPHEADER, array(
		    'X-Auth-Email: '.$auth['email'],
		    'X-Auth-Key: '.$auth['key']
		));
		$server_output = json_decode(curl_exec($ch),true);
		curl_close ($ch);

		if($server_output['success'] == 1) {
			for($i = 0; $i< sizeof($server_output['result']);$i++){
			if($server_output['result'][$i]['name'] ==  $_SERVER['HTTP_HOST']){
					return $server_output['result'][$i]['id'];
				}
			}
		}
		return false;
	}
	
}

?>