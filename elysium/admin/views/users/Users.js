
class Users extends View{
	
	constructor(){
		super();
		this.addClass("Users");

		var header = new Header(1);
		header.text = "Manage Users";
		this.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"User.getUsers"});	
		admin.addLoading();	
	};
	
	onLoad(e){
		admin.removeLoading();		
		var add = new Button();
		add.text = "Create New";
		this.add(add);
		add.addListener(MouseEvent.CLICK,this.onAdd,this);
		
		for(var i in e.data.data){
			var temp = new UsersItem(e.data.data[i]);
			this.add(temp);
		};
	};
	
	onAdd(e){
		Conductor.launch(["editUser"]);
	};
};



class UsersItem extends Anchor{
	
	constructor(data){
		super();

		this.addClass("UsersItem");
		this.data = data;

		var header = new Header(2);
		header.text = this.data.username;
		this.addChild(header);
		
		if(data.admin){
			var admin = new Header(3);
			admin.text = "Admin";
			this.addChild(admin);
		};
		
		this.href = "#!/editUser/"+this.data.id;
	};
};