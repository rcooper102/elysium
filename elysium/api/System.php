<?php

class System{	
	
	public function getSettings($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){
				$data = Database::query("SELECT * FROM config");
				$data = Database::compileArray($data);
				$return = array();
				for($i = 0;$i < sizeof($data); $i ++){
					if($data[$i]['value'] == null){
						$data[$i]['value'] = "";	
					}
					$return[$data[$i]['setting']] = $data[$i]['value'];
				}				
				return $return;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function saveSettings($params){
		$user = new User();
		if($user->isLoggedIn(array())){	
			if($user->isAdmin(array())){
				Database::query("UPDATE config SET value = '".$params['site_title']."' WHERE setting = 'site_title'");
				Database::query("UPDATE config SET value = '".$params['site_description']."' WHERE setting = 'site_description'");
				Database::query("UPDATE config SET value = '".$params['cloudflare']."' WHERE setting = 'cloudflare'");
				Database::query("UPDATE config SET value = '".$params['cloudflare_email']."' WHERE setting = 'cloudflare_email'");
				return true;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}
	}
	
	public function uploadImage($params){
		$user = new User();
		if($user->isLoggedIn(array())){
			return self::uploadFile("images");		
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}	
	}
	
	public function uploadDocument($params){
		$user = new User();
		if($user->isLoggedIn(array())){
			return self::uploadFile("images");		
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}	
	}
	
	private function uploadFile($path){
			if (!file_exists('../'.$path.'/')) {
				mkdir('../'.$path.'/', 0777, true);
			}
			
			if (!file_exists('../'.$path.'/uploads/')) {
				mkdir('../'.$path.'/uploads/', 0777, true);
			}
					
			$filename = explode(".",$_SERVER['HTTP_X_FILENAME']);
			$filename = str_replace(" ","-",$filename[0]);
			$filename = preg_replace("/[^A-Za-z0-9\-]/", '', $filename);
			$filename = explode("-_-",$filename);
			$filename = $filename[0];
			if(sizeof($filename) > 20){
				$filename = substr($filename,0,20);
				
			}
			
			$fn = (isset($_SERVER['HTTP_X_FILENAME']) ? $_SERVER['HTTP_X_FILENAME'] : false);
			file_put_contents("../".$path."/uploads/".$fn,	file_get_contents('php://input'));
			
			$type = explode(".",$fn);
			$name = $filename."-_-".time().rand(1,100000000).$params['fileIndex'].".".strtolower($type[sizeof($type)-1]);
			rename("../".$path."/uploads/".$fn,"../".$path."/uploads/".$name);
			
			$return =  array();
			$return['type'] = $type[1];
			$return['file'] = "/".$path."/uploads/".$name;
			$return['name'] = $type[0];
			
			return $return;		
	}
	
	
}

?>