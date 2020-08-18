<?php

class Template{	

	protected $content = "";

	public function __construct($file,$variables){	
		$file = "../".$file;	
		$template = file_get_contents($file, FILE_USE_INCLUDE_PATH);		
		foreach($variables as $key => $value){
			$template = str_replace("{[".$key."]}",$value,$template);
			$matches = array();
			$reg = '/\{\['.$key.'\[([^&]*?)-([^&]*?)\]\]\}/';	
			
			$result = preg_match_all($reg, $template, $matches);
			for($i = 0;$i<sizeof($matches[0]);$i++) {
				$val = str_replace("/images/uploads/","/images/uploads/".$matches[1][$i]."-".$matches[2][$i]."/",$value);
				$template = str_replace($matches[0][$i],$val,$template);
			}
		}	
		
		$template = preg_replace('/src="([\w\W]+?)gif\?width=211([\w\W]+?) \/>/',"src=\"$1gif\" />",$template);
		$template = preg_replace('/src="([\w\W]+?)\?width=211([\w\W]+?) \/>/',"src=\"$1?width=2000&height=2000\" />",$template);
		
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