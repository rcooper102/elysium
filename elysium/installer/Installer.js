function Installer(){ extend(View,this);

	var self = this;
	self.addClass("Installer");
	
	var fields = {
		"Database Name":"DB_NAME",
		"Database User":"DB_USER",
		"Database Password":"DB_PASS",
		"Database Host":"DB_HOST",
		"Admin Username":"ADMIN_USER",
		"Admin Password":"ADMIN_PASS",	
	};
	
	var inputs = [];
	var button;
	
	self.Installer = function(){
		Body.addChild(self);
		
		var header = new Header(1);
		self.add(header);
		header.text = "Elysium";
		
		var header = new Header(2);
		self.add(header);
		header.text = "Installer";
		
		for(var i in fields){			
			var input = new StandardInput();
			input.text = i;
			self.add(input);
			inputs[fields[i]] = input;	
		};
		
		button = new Button();
		button.text = "Install";		
		self.add(button);
		
		button.addListener(MouseEvent.CLICK,onClick);
	};
	
	var onClick = function(e){
		for(var i in inputs){
			if(inputs[i].value == ""){
				var modal = new Modal();
				modal.text = "All fields are mandatory.";
				modal.addButton("ok");	
				return;
			};
		};
		
		var ajax = new Ajax("./");
		ajax.addListener(AjaxEvent.COMPLETE,onComplete);
		var d = {};
		for(var i in inputs){
			d[i] = inputs[i].value;	
		};
		ajax.send(d);
	};
	
	var onComplete = function(e){
		if(e.data.success == true){
			window.location.href = "/admin";	
		}else{
			var modal = new Modal();
			modal.text = "Unable to connect to database.";
			modal.addButton("ok");	
		};
	};
	
	
	
	self.RESOLVE(Installer);
};