<?php

$query = '
	ALTER TABLE applications ADD default_sequence INT(1) DEFAULT "1";
';
	
Database::query($query);
	
?>