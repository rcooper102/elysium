<?php
Utils::import("elysium.lib.Template");
Utils::import("elysium.lib.JAPI");
Utils::import("elysium.api.User");

class Installer{

	public static $connection;

	public function Installer(){
		$type = explode(";",$_SERVER["CONTENT_TYPE"]);
		if($type[0] == "application/json"){				
			$params = json_decode(file_get_contents('php://input'), true);	
		}
		
		if(isset($params) && isset($params['DB_NAME'])){		
			$default = array(
				"DB_NAME"=>trim($params['DB_NAME']),
				"DB_USER"=>trim($params['DB_USER']),
				"DB_PASSWORD"=>trim($params['DB_PASS']),
				"DB_HOST"=>trim($params['DB_HOST'])	
			);			
			self::$connection = mysqli_connect($default['DB_HOST'],$default['DB_USER'],$default['DB_PASSWORD']) or die(self::error("DB_CONNECT_FAIL"));
			mysqli_select_db(self::$connection,$default['DB_NAME']) or die(self::error("DB_CONNECT_FAIL"));			
				
			if (!file_exists('../config.json')) {
				file_put_contents("../config.json",json_encode($default));
			}
			
			$config = new Config();
			Version::check();
			
			
			$user = new User();
			$user->createUser(array("username"=>$params['ADMIN_USER'],"password"=>$params['ADMIN_PASS']),true);
			
			$return = array("success"=>true);
			echo json_encode($return);
			exit;
		}		
		$template = new Template("elysium/installer/index.html",array("data"=>json_encode($data)));		
		
		echo $template->getString();	
	
	}
	
	public function error($code){
		$return = array("success"=>false,"error"=>$code);
		echo json_encode($return);
		exit;
	}
	
}

?>