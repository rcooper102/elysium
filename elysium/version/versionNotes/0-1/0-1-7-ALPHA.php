<?php

$query = '
	CREATE TABLE IF NOT EXISTS users (
  id int(10) NOT NULL AUTO_INCREMENT,
  username varchar(15) NOT NULL,
  password varchar(150) NOT NULL,
  salt varchar(150) NOT NULL,
  permissions text NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM  DEFAULT CHARSET=latin1 AUTO_INCREMENT=41627 ;

';
	
Database::query($query);
	
?>