<?php

class User{
	
	private $userId;

	public function createHash($params){		
		if(empty($params['salt'])){			
			$salt = hash("sha512",uniqid(mt_rand(), true));
		}else{
			$salt = $params['salt'];
		}			
		return array(
			"salt"=>$salt,
			"hash"=>hash("sha512",$params['username'].$salt.$params['password'])
		);
	}
	
	public function logIn($params){				
		$data = $this->getUser(array("username"=>$params['username']));		
		$return['success'] = false;
		$hashed = $this->createHash(array("username"=>$params['username'],"password"=>$params['password'],"salt"=>$data['salt']));				
		if($data['password'] == $hashed['hash']){
			$return['success'] = true;
			$return['username'] = $params['username'];
			$this->userId = $return['id'] = intval($data['id']);
			$_SESSION['username'] = $params['username'];
			$_SESSION['password'] = $params['password'];	
		}			
		return $return;				
	}
	
	public function isLoggedIn($params){
		if($this->userId){
			return $this->userId;	
		}
		if(empty($_SESSION['username'])){
			return false;
		}else{			
			$check = $this->logIn(array("username"=>$_SESSION['username'],"password"=>$_SESSION['password']));	
			if($check['success']){
				return intval($check['id']);	
			}else{
				return false;	
			}
		}		
	}
	
	public function logOut($params){
		session_destroy();	
	}
	
	public function getPermissions($params){
		if($this->isLoggedIn(array())){
			$data = $this->getUser(array("username"=>$params['username']));	
			if($data){							
				return $data['permissions'];
			}
		}
	}
	
	public function createUser($params,$installer = false){
		if($installer || $this->isLoggedIn(array())){			
			if($installer || $this->isAdmin(array())){					
				$data = Database::query("SELECT * FROM users WHERE username = '".$params['username']."' LIMIT 1");
				$data = Database::compileArray($data);
				if($data[0]){	
					return JAPI::error(E_DUPLICATE_ENTRY);
				}				
				$def = json_encode(array("admin"=>$installer,"applications"=>array()));					
				$hashed = $this->createHash(array("username"=>$params['username'],"password"=>$params['password']));	
				$data = Database::query("INSERT INTO users (username,password,salt,permissions) VALUES ('".$params['username']."','".$hashed['hash']."','".$hashed['salt']."','".$def."')");
				return Database::insertId();
			}else{
				return JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			return JAPI::error(E_NOT_LOGGED_IN);	
		}
		
	}
	
	public function deleteUser($params){
		if(JAPI::requiredParams(array("target"))){
			if($this->isLoggedIn(array())){			
				if($this->isAdmin(array())){					
					$data = Database::query("DELETE FROM users WHERE id = '".$params['target']."' LIMIT 1");					
					return true;
				}else{
					JAPI::error(E_NOT_ALLOWED);	
				}
			}else{
				JAPI::error(E_NOT_LOGGED_IN);	
			}
		}
	}
	
	public function isAdmin($params){
		if($this->isLoggedIn(array())){
			$perms = $this->getPermissions(array("username"=>$_SESSION['username'])); 
			if($perms['admin'] == true){	
				return true;
			}
		}
		return false;
	}
	
	public function setAdmin($params){
		if(JAPI::requiredParams(array("username","value"))){
			if($this->isLoggedIn(array())){
				if($this->isAdmin(array())){
					$data = $this->getUser(array("username"=>$params['username']));						
					$perms = $data['permissions'];	
					if($params['value'] == "true"){				
						$perms['admin'] = true;		
					}else{
						$perms['admin'] = false;	
					}
					Database::query("UPDATE users SET permissions = '".json_encode($perms)."' WHERE username = '".$params['username']."'");								
					return true;
				}else{
					JAPI::error(E_NOT_ALLOWED);	
				}
			}else{
				return JAPI::error(E_NOT_LOGGED_IN);	
			}
		}				
	}
	
	public function changePassword($params){				
			if($this->isLoggedIn(array())){
				$verified = false;
				if(!isset($params['username'])){
					$params['username'] = $_SESSION['username'];	
				}				
				if($this->isAdmin(array()) && $params['username'] != $_SESSION['username']){
					$verified = true;	
				}else{
					
					$check = $this->logIn(array("username"=>$params['username'],"password"=>$params['old_password']));
					if($check['success']){
						$verified = true;	
					}
				}			
				if($verified){
					if($params['username'] == $_SESSION['username']){
						$_SESSION['password'] = $params['password'];
					};
					$hashed = $this->createHash(array("username"=>$params['username'],"password"=>$params['password']));
					Database::query("UPDATE users SET password = '".$hashed['hash']."', salt = '".$hashed['salt']."' WHERE username = '".$params['username']."'");	
					return true;
				}else{
					JAPI::error(E_NOT_ALLOWED);	
				}
			}else{
				return JAPI::error(E_NOT_LOGGED_IN);
			}		
	}
	
	public function setPermission($params){
		if(JAPI::requiredParams(array("username","application","value"))){
			if($this->isLoggedIn(array())){		
				if($this->isAdmin(array())){			
					$data = $this->getUser(array("username"=>$params['username']));						
					$perms = $data['permissions'];					
					$perms['applications'][$params['application']] = $params['value'];					
					Database::query("UPDATE users SET permissions = '".json_encode($perms)."' WHERE username = '".$params['username']."'");								
					return true;
				}else{
					JAPI::error(E_NOT_ALLOWED);	
				}
			}else{
				JAPI::error(E_NOT_LOGGED_IN);	
			}
		}
	}
	
	public function getPermission($params){
		if($this->isLoggedIn(array())){	
			if(!$params['username']){
				$params['username'] = $_SESSION['username'];	
			}
			$data = $this->getUser(array("username"=>$params['username']));	
			if($data['permissions']['applications'][intval($params['application'])]){
				return $data['permissions']['applications'][intval($params['application'])];
			}else{
				return "none";	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);		
		}		
	}
	
	private function getUser($params){
		$data = Database::query("SELECT * FROM users WHERE username = '".$params['username']."' LIMIT 1");
		$data = Database::compileArray($data);
		$data[0]['permissions'] = json_decode($data[0]['permissions'],true);
		return $data[0];
	}	
	
	public function getFullUser($params){
		$data = Database::query("SELECT * FROM users WHERE id = '".$params['target']."' LIMIT 1");
		$data = Database::compileArray($data);
		$data[0]['permissions'] = json_decode($data[0]['permissions'],true);
		return $data[0];
	}	
	
	public function getUsers($params){		
		if($this->isLoggedIn(array())){	
			if($this->isAdmin(array())){
				$data = Database::query("SELECT * FROM users WHERE username != '".$_SESSION['username']."' ORDER BY username ASC");
				$data = Database::compileArray($data);
				$return = array();
				for($i = 0;$i < sizeof($data); $i ++){
					$perms = json_decode($data[$i]['permissions'],true);
					array_push($return,array(
						"id"=>intval($data[$i]['id']),
						"username"=>$data[$i]['username'],
						"admin"=>$perms['admin']
					));
				}				
				return $return;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}	
	}
	
	public function editUser($params){		
		if($this->isLoggedIn(array())){	
			if($this->isAdmin(array())){
				$id = $params['id'];
				
				$data = $params['data'];		
				
				if (!ctype_alnum($data['username'])) { 
				  		JAPI::error(INVALID_USERNAME);		
						return false;	
				 } 
				
				
				$d = Database::query("SELECT * FROM users WHERE username = '".$data['username']."' LIMIT 1");
				$d = Database::compileArray($d);
				if(sizeof($d) > 0){
					if($d[0]['id'] != $id){
						JAPI::error(DUPLICATE_ENTRY);		
						return false;				
					}
				}
				
				if($id == ""){
					Database::query("INSERT INTO users (username,password,salt,permissions) VALUES ('','','','')");
					$id = Database::insertId();	
				}			
				
				Database::query("UPDATE users SET				
					username = '".JAPI::cleanData($data['username'])."',
					permissions = '".JAPI::cleanData(json_encode($data['permissions']))."'				
				WHERE	id = ".$id);			
				
				
				if($data['password'] != ""){
						$this->changePassword(array("username"=>$data['username'],"password"=>Database::encode($data['password'])));
				}				
							
				return $id;
			}else{
				JAPI::error(E_NOT_ALLOWED);	
			}
		}else{
			JAPI::error(E_NOT_LOGGED_IN);	
		}	
	}
	
	
	
	
}

?>