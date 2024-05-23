<?php

class Listing extends BasePage{	
	
	public function __construct($data){	
		parent::__construct($data);
				
		$galleries = array();
		$calendars = array();
		foreach($data['return'][0]['fields'] as $key => $value){				
			if($value['type'] == "ImageGallery"){					
				$galleries[$key] = $key;	
			}
			
			if($value['type'] == "CalendarPicker"){					
				$calendars[$key] = $value['settings']['format'];	
			}
		}	
		
		$vars = array();
		
		$listing = "";	

		foreach($data['return'][0]['listing'] as $k => $node){		
			$vars = array();
			
			foreach($node['data'] as $key => $value){
				if(gettype($value) != "string" && isset($value['html'])){					
					$vars[$key] = $value['html'];
				}else{
				
					if($data['return'][0]['fields'][$key]['type'] == "StaticText" || $data['return'][0]['fields'][$key]['type'] == "RichText" || $data['return'][0]['fields'][$key]['type'] == "SimpleText"){
						if(intval($data['return'][0]['config']['blurb_size'])>0){
							$raw = $value;						
							if(strlen($value) > intval($data['return'][0]['config']['blurb_size'])){
								$snippet = strip_tags(($value));									
								$pos = strpos($snippet, ' ', intval($data['return'][0]['config']['blurb_size']));
								if ($pos !== false) {
									$value = substr($snippet, 0, $pos)."...";
								}								
							}
						}						
					}
					
					if($data['return'][0]['fields'][$key]['type'] == "CalendarPicker"){
						$value = date($calendars[$key],intval($value/1000));				
					}
					
					$d = $value;
					if(isset($galleries[$key])){
						$d = "";
						for($i = 0;$i<sizeof($value);$i++){
							$galleryTemplate = "";
							
							//If root page
							if(isset($data['return'][0]['application'])){
								$galleryTemplate = "templates/applications/".$data['return'][0]['application']['templates']."/listing/gallery_item.html";
							}

							//If subapp
							if(isset($data['return'][0]['templates'])){
								$galleryTemplate = "templates/applications/".$data['return'][0]['templates']."/listing/gallery_item.html";
							}

							if($galleries != "") {
								$temp = new Template($galleryTemplate,array("content"=>$value[$i]));
								$d .= $temp ->getString();
							}
						}					
					}	
						
						
					if($value != "" && file_exists("../templates/applications/".$data['return'][0]['templates']."/listing/".$key.".html")){
						$temp = new Template("templates/applications/".$data['return'][0]['templates']."/listing/".$key.".html",array("content"=>$d));
						$vars[$key] = $temp->getString();
					}else{				
						$vars[$key] = $d;
					}

					$vars[$key."_raw"] = $raw;
									
					foreach($data['return'][0]['fields'] as $k => $field){
						if(!isset($vars[$k])){
							$vars[$k] = "";	
						}
					}
					
				}
			
							
				
			}
			

			$vars['id'] = $node['id'];
			$vars['slug'] = $node['slug'];
			$vars['title'] = Template::preventOrphan(htmlspecialchars($node['title'],ENT_QUOTES,'UTF-8'));
			$vars['publish_date'] = date("M d, Y",intval($node['publish_date']));			
			
			$item = new Template("templates/applications/".$data['return'][0]['templates']."/listing/listing_item.html",$vars);
				$listing .= $item->getString();
		}		
		
		$vars = array();
		$vars['content'] = $listing;
		if(isset($_GET['query'])){
			$vars['query'] = $_GET['query'];
			$vars['query_url'] = urlencode(strip_tags($_GET['query']));
		}
		$vars['title'] = htmlspecialchars($data['return'][0]['title'],ENT_QUOTES,'UTF-8');
		$vars['record_count'] = $data['return'][0]['records']['count'];
		$vars['page_size'] = $data['return'][0]['records']['page_size'];
		$vars['current_page'] = $data['return'][0]['records']['page'];
		
		$content = new Template("templates/applications/".$data['return'][0]['templates']."/listing/listing.html",$vars);
		$this->addContent($content->getString());	
		if(file_exists("../templates/applications/".$data['return'][0]['templates']."/listing/head.html")){
			$headVars = array();
			foreach($vars as $name => $value){
				$headVars[$name] = htmlspecialchars(strip_tags($value));
				$headVars[$name."_blurb"] = htmlspecialchars($headVars[$name]);
				if(sizeof($headVars[$name."_blurb"]) > 160){
					$headVars[$name."_blurb"] = htmlspecialchars(substr($headVars[$name."_blurb"],0,160)."...");	
				}
			}
			$head = new Template("templates/applications/".$data['return'][0]['templates']."/listing/head.html",$headVars);
			$this->addHead($head->getString());
		}
	}
}

?>