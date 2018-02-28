<?php

$query = '
	ALTER TABLE applications ADD page_slugs INT(2) DEFAULT 1;
';
	
Database::query($query);
	
?>