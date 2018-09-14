<?php

class Template{	

	protected $content = "";

	public function Template($file,$variables){	
		$file = "../".$file;	
		$template = file_get_contents($file, FILE_USE_INCLUDE_PATH);		
		foreach($variables as $key => $value){
			$template = str_replace("{[".$key."]}",$value,$template);	
		}	
		
		$template = preg_replace('/<img src="([\w\W]+?)gif\?width=211([\w\W]+?) \/>/',"<img src=\"$1gif\" />",$template);
		$template = preg_replace('/<img src="([\w\W]+?)\?width=211([\w\W]+?) \/>/',"<img src=\"$1?width=2000&height=2000\" />",$template);
		
		$this->content = $template;
	}
	
	public function getString(){	
		return $this->content;	
	}

	public static function preventOrphan($string) {
		$str = explode(" ", $string);
		$last = array_pop($str);
		$ret = join(" ",$str);
		if($ret !== ""){
			return $ret."&nbsp".$last;
		}
		return $last;
	}
}

?>