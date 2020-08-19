<?php

class RSS{	
	
	public function __construct($data){	
	
		$content = "";	
		$http = isset($_SERVER["HTTPS"]) ? 'https://' : 'http://';

		$imageField = "";

		foreach($data['return'][0]['fields'] as $key => $value){	
			if($value['type'] == "ImageUploader" && $imageField === "") {
				$imageField = $key;
				break;
			}
		}
		
		foreach($data['return'][0]['listing'] as $key => $value){	
				
				$vars = array();
				$vars['title'] = $value['title'];
				if(isset($value['data']['subtitle'])){
					$vars['title'] .= " ".$value['data']['subtitle'];
				}
				
				$vars['url'] = $http.$_SERVER['SERVER_NAME'];
				
				if(isset($value['slug']) && $value['slug'] != "null"){		
					$vars['url'] .= "/".$value['slug'];
				}
				
				if($value['slug'] === "null"){
					$vars['guid'] = $value['id'];
					$vars['ispermalink'] = "false";
				}else{
					$vars['guid'] = $vars['url'];
					$vars['ispermalink'] = "true";
				}
				
				
				if($value['data']['content']){
					$vars['description'] = 	$value['data']['content'];
				}else{
					$vars['description'] = "";	
				}

				if($imageField !== "") {
					$vars['rss-image'] = $http.$_SERVER['HTTP_HOST'].$value['data'][$imageField];
				}
				
				
				$vars['date'] = date(DATE_RSS,intval($value['publish_date']));
				
				$temp = new Template("templates/xml/rss_item.xml",$vars);
				$content .= $temp->getString();
			
		};
		if($content != ""){
			$vars = array("content"=>$content);
			$vars['url'] = $http.$_SERVER['SERVER_NAME'];
			$vars['title'] = Brain::getConfig("site_title");
			$vars['description'] = Brain::getConfig("site_description");
			$content = new Template("templates/xml/rss.xml",$vars);
			echo $content->getString();	
		}
	}
}

?>