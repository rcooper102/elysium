<?php

class Page extends BasePage{	
	
	public function __construct($data){	
		parent::__construct($data);
		date_default_timezone_set('UTC');
		$galleries = array();
		
		foreach($data['return'][0]['application']['fields'] as $key => $value){				
			if($value['type'] == "ImageGallery"){					
				$galleries[$key] = $key;	
			}
			
			if($value['type'] == "CalendarPicker"){
				$data['return'][0]['data'][$key] = date($value['settings']['format'],intval($data['return'][0]['data'][$key])/1000);
			}
		}	
		
		$vars = array();
		foreach($data['return'][0]['data'] as $key => $value){	
			$d = $value;	
			if(isset($galleries[$key])){
				$d = "";
				for($i = 0;$i<sizeof($value);$i++){
					$temp = new Template("templates/applications/".$data['return'][0]['application']['templates']."/page/gallery_item.html",array("content"=>$value[$i]));
					$d .= $temp ->getString();
				}		
			}

			if($d != "" && $value != "" && file_exists("../templates/applications/".$data['return'][0]['application']['templates']."/page/".$key.".html")){			
				$temp = new Template("templates/applications/".$data['return'][0]['application']['templates']."/page/".$key.".html",array("content"=>$d));
				$vars[$key] = $temp->getString();
			}else{				
				$vars[$key] = $d;
			}
		}
		
		$vars['keywords'] = "";
		foreach($data['return'][0]['keywords'] as $key => $value){
			$vars['keywords'] .= "<a href='/".$data['return'][0]['application']['slug']."?query=".$value."'>".$value."</a>";	
		}
		
		$vars['title'] = Template::preventOrphan(htmlspecialchars($data['return'][0]['title'],ENT_QUOTES,'UTF-8'));
		$vars['publish_date'] = date("M d, Y",intval($data['return'][0]['publish_date']));
		$vars['id'] = $data['return'][0]['id'];
		
		$content = new Template("templates/applications/".$data['return'][0]['application']['templates']."/page/page.html",$vars);
		$this->addContent($content->getString());	
		if(file_exists("../templates/applications/".$data['return'][0]['application']['templates']."/page/head.html")){
			$headVars = array();
			foreach($vars as $name => $value){
				$headVars[$name] = strip_tags($value);
				$headVars[$name."_blurb"] = $headVars[$name];
				if(sizeof($headVars[$name."_blurb"]) > 160){
					$headVars[$name."_blurb"] = substr($headVars[$name."_blurb"],0,160)."...";	
				}
			}
			$head = new Template("templates/applications/".$data['return'][0]['application']['templates']."/page/head.html",$headVars);
			$this->addHead($head->getString());
		}	
	}
}
?>