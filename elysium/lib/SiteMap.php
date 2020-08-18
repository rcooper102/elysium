<?php

class SiteMap{	
	
	public function __construct($data){	
		$content = "";		
		
		foreach($data as $key => $value){
			if(isset($value['slug']) && $value['slug'] != "null"){			
				$value['loc'] = "http://".$_SERVER['SERVER_NAME']."/".$value['slug'];			
				$temp = new Template("templates/xml/sitemap_item.xml",$value);
				$content .= $temp->getString();
			}
		};
		
		$vars = array("content"=>$content);
		$content = new Template("templates/xml/sitemap.xml",$vars);
		echo $content->getString();	
	}
}

?>