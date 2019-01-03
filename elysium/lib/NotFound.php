<?php

class NotFound extends BasePage{	
	
	public function NotFound(){	
		header("HTTP/1.0 404 Not Found");
		parent::BasePage(array("title"=>"Not Found"));
		
		$content = new Template("templates/html/404.html",array());
		$this->addContent($content->getString());	
	}
}

?>