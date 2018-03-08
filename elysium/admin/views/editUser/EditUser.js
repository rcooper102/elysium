class EditUser extends View{
	
		constructor(target){
			super();
			this.addClass("EditUser");
			
			this._id = target;
			this.username;
			this.password;
			this.adminBtn;
			this.apps = [];
			this.btn;
			this.appsHolder;
			this.del;
		
			var header = new Header(1);
			header.text = "Edit User";
			this.add(header);
			
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
			ac.send({method:"Application.getApps"});
			admin.addLoading();
		};
			
		onLoad (e){
			admin.removeLoading();
			
			this.username = new StandardInput();
			this.username.text = "username";
			this.add(this.username);		
			
			
			this.password = new StandardInput();
			this.password.text = "password";
			this.add(this.password);
			
			var ad = new Header(2);
			ad.text = "Administrator";
			this.add(ad);
			
			this.adminBtn = new Switch();
			this.adminBtn.text = "Admin";
			this.add(this.adminBtn);
			this.adminBtn.addListener(Event.CHANGE,this.onAdminChange,this);
			
			this.appsHolder = new Div();
			this.appsHolder.addClass("appsHolder");
			this.add(this.appsHolder);
			
			this.appsHeader = new Header(2);
			this.appsHeader.text = "Application Permissions";
			this.appsHolder.addChild(this.appsHeader);

			for(var i = 0;i<e.data.data.length;i++){
				if(e.data.data[i].sub != "1"){
					this.apps[e.data.data[i].id] = new EditUserPermission(e.data.data[i]);
					this.appsHolder.addChild(this.apps[e.data.data[i].id]);
				};
			};		
			
			this.btn  = new Button();
			this.btn.text = "Save";
			this.add(this.btn);	
			this.btn.addListener(MouseEvent.CLICK,this.onSave,this);
		
			this.del = new Button();
			this.del.text = "delete";
			this.del.addListener(MouseEvent.CLICK,this.onDel,this);

			if(this._id){
				this.add(this.del);			
			};
			
			if(this._id){
				var ac = new Ajax(API);
				ac.addListener(AjaxEvent.COMPLETE,this.onLoadUser,this);
				ac.send({method:"User.getFullUser",target:this._id});
				admin.addLoading();
			}else{
				this.onAdminChange(null);
			};
			
		};
		
		onDel (e){
			var modal = new Modal();
			modal.text = "Are you sure you want to this.delete this chap?";
			var btn = modal.addButton("Yes");
			modal.addButton("No");
			btn.addListener(MouseEvent.CLICK,this.onDelConfirm,this);
		};
		
		onDelConfirm (e){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onDeleteComplete,this);
			ac.send({method:"User.this.deleteUser",target:this._id});
			admin.addLoading("this.deleting...");
		};
		
		onDeleteComplete (e){
			admin.removeLoading();
			Conductor.launch(["users"]);
		};
		
		onSave (e){
			var errors = false;
			if(this.username.value == ""){
				this.username.error = "You must select a this.username.";
				this.username.obj.focus();
				errors = true;
			};
			if(!this._id && this.password.value == ""){
				this.password.error = "You must set a this.password.";
				this.password.obj.focus();
				errors = true;
			};
			
			if(!errors){		
				var d = {
					"username":this.username.value.toLowerCase(),
					"password":this.password.value,
					"permissions":{
						"admin":this.adminBtn.value,
						"applications":{}
					}				
				}
				for(var i in this.apps){
					d.permissions.applications[i] = this.apps[i].value;
				};
				if(!this._id){
					this._id = "";
				};
				var ac = new Ajax(API);
				ac.addListener(AjaxEvent.COMPLETE,this.onSaveComplete,this);
				ac.send({method:"User.editUser",id:this._id,data:d});
				admin.addLoading("saving...");
			};
		};
		
		onSaveComplete (e){
			if(e.data.data == false){				
				if(e.data.errors[0] == "DUPLICATE_ENTRY"){
					this.username.error = "this.username has already been taken.";
				}else if(e.data.errors[0] == "INVALID_USERNAME"){
					this.username.error = "usernames can only contain letters and numbers.";
				};
				this.username.focus();
				this.username.select();
			}else{			
				this._id = e.data.data;
				this.add(this.del);					
			};
			admin.removeLoading();
		};
		
		onAdminChange (e){
			if(!this.adminBtn.value){
				this.appsHolder.style.height = "auto";
			}else{
				this.appsHolder.style.height = "0px";
			};
		};
		
		onLoadUser (e){
			admin.removeLoading();
			this.username.value = e.data.data.username;
			this.adminBtn.value = e.data.data.permissions.admin;
			
			for(var i in e.data.data.permissions.applications){	
				if(this.apps[i]){		
					this.apps[i].value = e.data.data.permissions.applications[i];
				};
			};		
			this.onAdminChange(null);	
		};
};


class EditUserPermission extends Div{
	
	constructor(data){
		super();
		this.addClass("EditUserPermission");
		
		this.data = data;
		this.buttons = [];
		this.options = ["none","edit","publish"];
		this._value;

		var label = new Label();
		label.text = this.data.name;
		this.addChild(label);
		
		for(var i in this.options){
			this.buttons[this.options[i]] = new Button();
			this.buttons[this.options[i]].text = this.options[i];
			this.addChild(this.buttons[this.options[i]]);	
			this.buttons[this.options[i]].addListener(MouseEvent.CLICK,this.onClick,this);	
		};
		
		this.value = "none";
	};
	
	onClick (e){
		this.value = e.target.text;
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	set value (target){
		if(this._value != target){
			this._value = target;
			for(var i in this.buttons){
				if(i == target){
					this.buttons[i].active = true;
				}else{
					this.buttons[i].active = false;
				};
			};
		};
	};
	
	get value (){
		return this._value;
	};
};