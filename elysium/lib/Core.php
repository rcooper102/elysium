<?php
Utils::import("elysium.lib.Template");
Utils::import("elysium.lib.BasePage");
Utils::import("elysium.lib.SubApp");
Utils::import("elysium.lib.Page");
Utils::import("elysium.lib.Listing");
Utils::import("elysium.lib.NotFound");
Utils::import("elysium.lib.Brain");
Utils::import("elysium.lib.RSS");
Utils::import("elysium.lib.SiteMap");
Utils::import("elysium.lib.SummaryHelper");

class Core{
	
	private $slug;
	private $page;
    private $data = array();
	
    private $json = false;
	private $rss = false;
    
	public function __construct(){
		date_default_timezone_set('America/Vancouver');
        $this->slug = $_GET['url'];
        
        if(substr($this->slug,0,5) == "json/"){
            $this->json = true;
            $this->slug = substr($this->slug,5);
        }  
		
		if(substr($this->slug,0,4) == "json"){
            $this->json = true;
            $this->slug = substr($this->slug,4);
        }    
		
		if(substr($this->slug,0,4) == "rss/"){
            $this->rss = true;
            $this->slug = substr($this->slug,4);
        }   
		
		if(substr($this->slug,0,3) == "rss"){
            $this->rss = true;
            $this->slug = substr($this->slug,3);
        }    
        
        if(isset($_GET['_escaped_fragment_'])){            
            $this->slug = $_GET['_escaped_fragment_'];  
        }
        
		$this->slug = ltrim($this->slug,"/");
		$this->slug = rtrim($this->slug,"/");		
 
        $this->loadPage();
	}
	
	private function loadPage(){
		if($this->slug == "admin"){
			$content = new Template("elysium/admin/index.html",array());
			echo $content->getString();	
		}else if($this->slug == "null"){
			header("Cache-Control: max-age=2592000");
			$this->page = new NotFound();
		}else if($this->slug == "sitemap.xml"){
			header("Content-type: text/xml");
			header("Cache-Control: max-age=3600");
			$this->page = new SiteMap(Brain::compileURLList());
		}else{		
			$this->data['return'] = array(Brain::loadApplication($this->slug));
			if(!$this->data['return'][0]){
				$this->data['return'] = Brain::loadPages($this->slug)['listing'];
				$this->data['type'] = "Page";				
				foreach($this->data['return'][0]['application']['fields'] as $key => $value){					
					if($value['type'] == "SubApp"){
						$sub = new SubApp($this->data['return'][0]['id'],$value['settings']);							
						if($this->json){
							$this->data['return'][0]['data'][$key] = $sub->getData();
						}else{
							$this->data['return'][0]['data'][$key] = $sub->getString();
						}
					}
				}
			}else{
				$this->data['type'] = "Listing";	
				$this->data = SubApp::iterateSubApps($this->data);	
			}
			
			if($this->json){
				header('Content-type: application/json');			
				echo json_encode($this->data);
				   
			}else if($this->rss){
				if($this->data['type'] == "Listing"){
					header('Content-Type: application/rss+xml; charset=utf-8');
					header("Cache-Control: max-age=3600");
					$this->page = new RSS($this->data);
				}else{
					header("Cache-Control: max-age=2592000");
					$this->page = new NotFound();
					$this->page->construct();
				}
			}else{

				$permission = 1;
				if($this->data['return'][0]['permission'] == 0 && $this->data['type'] == "Page") {
					$permission = 0;
				}

				if(sizeof($this->data['return']) == 0 || $permission == 0){
					header("Cache-Control: max-age=2592000");
					$this->page = new NotFound();
				}else if($this->data['type'] == "Page"){
					header("Cache-Control: max-age=86400");
					$this->page = new Page($this->data);				
				}else if($this->data['type'] == "Listing"){
					header("Cache-Control: max-age=3600");					
					$this->page = new Listing($this->data);
				};
				$this->page->construct();
				
			}	
		}
	}
	
}


?>