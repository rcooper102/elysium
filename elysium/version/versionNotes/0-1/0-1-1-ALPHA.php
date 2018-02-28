<?php

$query = '
	CREATE TABLE applications (
  id int(11) NOT NULL AUTO_INCREMENT,
  slug varchar(501) NOT NULL,
  config longtext NOT NULL,
  fields longtext NOT NULL,
  templates varchar(60) NOT NULL,
  title varchar(255) NOT NULL,
  name varchar(255) NOT NULL,
  
  PRIMARY KEY (id)
);



';
	
Database::query($query);
	
?>