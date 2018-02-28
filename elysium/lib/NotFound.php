<?php

class NotFound extends BasePage{	
	
	public function NotFound(){	
		parent::BasePage(array("title"=>"Not Found"));
		
		$content = new Template("templates/html/404.html",array());
		$this->addContent($content->getString());	
	}
}

?>