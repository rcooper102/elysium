<?php

class BasePage{	

	protected $content = array();
	protected $navigation = "";
	protected $header = "";
	protected $footer = "";
	protected $css = array();
	protected $js = array();
	protected $title = "";
	protected $head = array();

	public function __construct($data=false){
		if($data){
			$this->loadTemplates($data['return'][0]['title']);
		}
	}

	public function loadTemplates($title) {
		$this->setTitle($title);
		$this->navigation = $this->loadStaticTemplate("templates/html/navigation.html");
		$this->footer = $this->loadStaticTemplate("templates/html/footer.html");
		$this->header = $this->loadStaticTemplate("templates/html/header.html");
	}
	
	protected function loadStaticTemplate($target){
		$template = new Template($target,array());
		return $template->getString();	
	}
	
	public function addContent($content){
		array_push($this->content,$content);
	}
	
	public function addCSS($css){
		array_push($this->css,$css);
	}
	
	public function addJs($js){
		array_push($this->js,$js);
	}
	
	public function setTitle($title){
		$this->title = $title;	
	}
	
	public function addHead($head){
		array_push($this->head,$head);
	}
	
	public function getContent(){
		return join("\n",$this->content);	
	}

	public function cleanTemplateVars($string){
		return preg_replace('/{\[[^\]}]*\]}/', '', $string);
	}
	
	public function construct(){
		
		for($i = 0;$i<sizeof($this->js);$i++){
			$this->js[$i] = "<script type='text/javascript' src='".$this->js[$i]."'></script>";	
		}
		
		for($i = 0;$i<sizeof($this->css);$i++){
			$this->css[$i] = "<link rel='stylesheet' href='".$this->css[$i]."' />";	
		}		
		
		$template = new Template("templates/html/core.html",array(		
			"content" => join("\n",$this->content),
			"navigation" => $this->navigation,
			"header" => $this->header,
			"footer" => $this->footer,
			"title" => $this->title,
			"css" => join("\n",$this->css),
			"js" => join("\n",$this->js),
			"head" => join("\n",$this->head)
		));		
		echo $this->cleanTemplateVars($template->getString());
	}
	
}

?>