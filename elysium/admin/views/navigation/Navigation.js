class Navigation extends Div{
	
	constructor(){
		super();
		this.addClass("Navigation");
		this.container;
		this.buttons = {};
		this.opacity = 0;
		this.loading = 0;
	};

	addLoading(){
		this.loading ++;
		if(this.loading > 0 && this.spinner){
			this.spinner.opacity = 0.2;
		};
	};

	removeLoading(){
		this.loading --;
		if(this.loading <= 0  && this.spinner){
			this.spinner.opacity = 0;
		};
	};
	
	onLoad(e){
		this.text = "";

		this.nav = [
			{
				"label": `<i class="fa fa-pencil-alt" aria-hidden="true"></i>Content`,
				"url": "#!/content",
				admin: false,
			},
			{
				"label": `<i class="fa fa-lock" aria-hidden="true"></i>Password`,
				"url": "#!/password",
				admin: false,
			},	
			{
				"label": `<i class="fa fa-users" aria-hidden="true"></i>Users`,
				"url": "#!/users",
				admin: true,
			},
			{
				"label": `<i class="fa fa-cog" aria-hidden="true"></i> Site Settings`,
				"url": "#!/settings",
				admin: true,
			},	
			{
				"label": `<i class="fa fa-cubes" aria-hidden="true"></i> Applications`,
				"url": "#!/apps",
				admin: true,
			}			

		]

		
		var isAdmin = e.data.data;
		
		this.container = new Div();
		this.container.addClass("container");
		this.addChild(this.container);


		var logout = this.createButton("Logout","logout");
		logout.addListener(MouseEvent.CLICK,this.onLogout,this);

		this.spinner = this.createButton('<i class="fa fa-sync"></i>',"spinner");


		for(let i = 0; i < this.nav.length; i++) {
			this.nav[i].btn = this.createButton(this.nav[i].label, this.nav[i].style || "", this.nav[i].url || null);
		}
		
		this.active = this._active;
	};
	
	set active(target){
		this._active = target;
		if(!this.nav) { return; }
		for(let i = 0; i < this.nav.length; i++) {			
			this.nav[i].btn.active = `#!/${this._active}` === this.nav[i].url;			
		}
	};
	
	get active(){
		return this._active;
	};
	
	onLogout(e){
		this.dispatch(new NavigationEvent(NavigationEvent.LOGOUT));
	};
	
	createButton(name,className,url){
		var btn = new Button();
		btn.text = name
		if(className){
			btn.addClass(className);
		};
		if(url){
			btn.href = url;
		};
		this.container.addChild(btn);
		return btn;	
	}
	
	loggedOut(){
		this.opacity = 0;
		this.addListener(TransitionEvent.COMPLETE,this.onLoggedOut,this);
	};
	
	onLoggedOut(){
		this.removeListener(TransitionEvent.COMPLETE,this.onLoggedOut,this);
	};
	
	loggedIn(){	
		this.opacity = 1;
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"User.isAdmin"});
	};
};

NavigationEvent.LOGOUT = "NavigationEvent.LOGOUT";

function NavigationEvent(type){
	this.type = type;
};
