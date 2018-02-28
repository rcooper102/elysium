<?php

$query = '
	CREATE TABLE pages (
  id int(11) NOT NULL AUTO_INCREMENT,
  slug varchar(500) NOT NULL,
  data longtext NOT NULL,
  title varchar(255) NOT NULL,
  publish_date int(15) NOT NULL,
  last_update int(15) NOT NULL,
  published int(1) NOT NULL,
  keywords longtext NOT NULL,
  application int(3) NOT NULL,
  
  PRIMARY KEY (id),
  FULLTEXT KEY data (title,slug,data,keywords)
) ENGINE=MyISAM AUTO_INCREMENT=46 DEFAULT CHARSET=latin1;



';
	
Database::query($query);
	
?>