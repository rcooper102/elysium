
function Users(){ extend(View,this);
	
	var self = this;
	this.addClass("Users");
	
	this.Users = function(){
		View.prototype.View.call(self);
		var header = new Header(1);
		header.text = "Manage Users";
		self.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"User.getUsers"});	
		admin.addLoading();	
	};
	
	var onLoad = function(e){
		admin.removeLoading();		
		var add = new Button();
		add.text = "Create New";
		self.add(add);
		add.addListener(MouseEvent.CLICK,onAdd);
		
		for(var i in e.data.data){
			var temp = new UsersItem(e.data.data[i]);
			self.add(temp);
		};
	};
	
	var onAdd = function(e){
		Conductor.launch(["editUser"]);
	};
	
	this.RESOLVE(Users);
	
};



function UsersItem(data){ extend(Anchor,this);
	
	var self = this;
	this.addClass("UsersItem");
	
	this.data = data;
	
	this.UsersItem = function(){
		var header = new Header(2);
		header.text = this.data.username;
		self.addChild(header);
		
		if(data.admin){
			var admin = new Header(3);
			admin.text = "Admin";
			self.addChild(admin);
		};
		
		this.href = "#!/editUser/"+this.data.id;
	};
	
	this.RESOLVE(UsersItem);
};