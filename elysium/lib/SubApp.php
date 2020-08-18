<?php

class SubApp{
	
	protected $content = "";
	protected $data;
	
	public function __construct($parent,$app){
		$this->data = Brain::getSubAppPages($app,$parent);		
		$this->data = SubApp::iterateSubApps($this->data);		
		$listing = new Listing($this->data);
		$this->content = $listing->getContent();
	}
	
	public static function iterateSubApps($d){
		if(isset($d['return'][0]['fields'])){
			foreach($d['return'][0]['fields'] as $key => $value){
				if($value['type'] == "SubApp"){
					for($j = 0;$j<sizeof($d['return'][0]['listing']);$j++){
						$temp = new SubApp($d['return'][0]['listing'][$j]['id'],$value['settings']);
						$d['return'][0]['listing'][$j]['data'][$key] = 	$temp->getData();
						$d['return'][0]['listing'][$j]['data'][$key]['html'] = $temp->getString();
					}
				}
			}
		}
		return $d;
	}
	
	public function getData(){
		return $this->data;	
	}
	
	public function getString(){
		return $this->content;	
	}
	
}

?>