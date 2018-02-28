<?php

$query = '
	CREATE TABLE IF NOT EXISTS media_cache (
  id int(10) NOT NULL AUTO_INCREMENT,
  url mediumtext NOT NULL,
  width int(10) NOT NULL,
  height int(10) NOT NULL,
  type varchar(10) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM  DEFAULT CHARSET=latin1 AUTO_INCREMENT=41627 ;

';
	
Database::query($query);
	
?>