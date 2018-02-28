function EditUser(target){ extend(View,this);
	
		var self = this;
		self.addClass("EditUser");
		
		var id = target;
		
		var username;
		var password;
		var adminBtn;
		var apps = [];
		var btn;
		var appsHolder;
		
		var del;
		
		this.EditUser = function(){
			View.prototype.View.call(self);
			var header = new Header(1);
			header.text = "Edit User";
			self.add(header);
			
		
			
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onLoad);
			ac.send({method:"Application.getApps"});
			admin.addLoading();
		};
			
		var onLoad = function(e){
			admin.removeLoading();
			
			username = new StandardInput();
			username.text = "Username";
			self.add(username);		
			
			
			password = new StandardInput();
			password.text = "Password";
			self.add(password);
			
			var ad = new Header(2);
			ad.text = "Administrator";
			self.add(ad);
			
			adminBtn = new Switch();
			adminBtn.text = "Admin";
			self.add(adminBtn);
			adminBtn.addListener(Event.CHANGE,onAdminChange);
			
			appsHolder = new Div();
			appsHolder.addClass("appsHolder");
			self.add(appsHolder);
			
			var appsHeader = new Header(2);
			appsHeader.text = "Application Permissions";
			appsHolder.addChild(appsHeader);
			
			for(var i = 0;i<e.data.data.length;i++){
				if(e.data.data[i].sub != "1"){
					apps[e.data.data[i].id] = new EditUserPermission(e.data.data[i]);
					appsHolder.addChild(apps[e.data.data[i].id]);
				};
			};		
			
			btn  = new Button();
			btn.text = "Save";
			self.add(btn);	
			btn.addListener(MouseEvent.CLICK,onSave);
			
			
				del = new Button();
				del.text = "Delete";
				del.addListener(MouseEvent.CLICK,onDel);
			if(id){
				self.add(del);			
			};
			
			if(id){
				var ac = new Ajax(API);
				ac.addListener(AjaxEvent.COMPLETE,onLoadUser);
				ac.send({method:"User.getFullUser",target:id});
				admin.addLoading();
			}else{
				onAdminChange(null);
			};
			
		};
		
		var onDel = function(e){
			var modal = new Modal();
			modal.text = "Are you sure you want to delete this chap?";
			var btn = modal.addButton("Yes");
			modal.addButton("No");
			btn.addListener(MouseEvent.CLICK,onDelConfirm);
		};
		
		var onDelConfirm = function(e){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onDeleteComplete);
			ac.send({method:"User.deleteUser",target:id});
			admin.addLoading("deleting...");
		};
		
		var onDeleteComplete = function(e){
			admin.removeLoading();
			Conductor.launch(["users"]);
		};
		
		var onSave = function(e){
			var errors = false;
			if(username.value == ""){
				username.error = "You must select a username.";
				username.obj.focus();
				errors = true;
			};
			if(!id && password.value == ""){
				password.error = "You must set a password.";
				password.obj.focus();
				errors = true;
			};
			
			if(!errors){		
				var d = {
					"username":username.value.toLowerCase(),
					"password":password.value,
					"permissions":{
						"admin":adminBtn.value,
						"applications":{}
					}				
				}
				for(var i in apps){
					d.permissions.applications[i] = apps[i].value;
				};
				if(!id){
					id = "";
				};
				var ac = new Ajax(API);
				ac.addListener(AjaxEvent.COMPLETE,onSaveComplete);
				ac.send({method:"User.editUser",id:id,data:d});
				admin.addLoading("saving...");
			};
		};
		
		var onSaveComplete = function(e){
			
			if(e.data.data == false){				
				if(e.data.errors[0] == "DUPLICATE_ENTRY"){
					username.error = "Username has already been taken.";
				}else if(e.data.errors[0] == "INVALID_USERNAME"){
					username.error = "Usernames can only contain letters and numbers.";
				};
				username.focus();
				username.select();
			}else{			
				id = e.data.data;
				self.add(del);					
			};
			admin.removeLoading();
		};
		
		var onAdminChange = function(e){
			if(!adminBtn.value){
				appsHolder.style.height = "auto";
			}else{
				appsHolder.style.height = "0px";
			};
		};
		
		var onLoadUser = function(e){
			admin.removeLoading();
			username.value = e.data.data.username;
			adminBtn.value = e.data.data.permissions.admin;
			
			for(var i in e.data.data.permissions.applications){	
				if(apps[i]){		
					apps[i].value = e.data.data.permissions.applications[i];
				};
			};		
			onAdminChange(null);	
		};
		
		
		
		
		this.RESOLVE(EditUser);
	
};


function EditUserPermission(data){ extend(Div,this);
	
	var self = this;
	this.addClass("EditUserPermission");
	
	this.data = data;
	
	var buttons = [];
	
	var options = ["none","edit","publish"];
	
	var _value;

	
	this.EditUserPermission = function(){
		var label = new Label();
		label.text = this.data.name;
		self.addChild(label);
		
		for(var i in options){
			buttons[options[i]] = new Button();
			buttons[options[i]].text = options[i];
			self.addChild(buttons[options[i]]);	
			buttons[options[i]].addListener(MouseEvent.CLICK,onClick);	
		};
		
		self.value = "none";
	};
	
	var onClick = function(e){
		self.value = e.target.innerHTML;
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	this.SET_value = function(target){
		if(_value != target){
			_value = target;
			for(var i in buttons){
				if(i == target){
					buttons[i].active = true;
				}else{
					buttons[i].active = false;
				};
			};
		};
	};
	
	this.GET_value = function(){
		return _value;
	};
	
	this.RESOLVE(EditUserPermission);
	
};