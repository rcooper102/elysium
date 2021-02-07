var API = "/elysium/api.php";


class Admin extends Div{
	
	constructor(){
		super();
		this.addClass("Admin");
		this.currentView;
		this.currentURL = [];
		this.redirectedURL;
	    this.nav;
		this.pulseCount = 0;
		this.loadingModal;
		this.loading = 0;
		this.loggedIn = false;

		Body.addChild(this);
		
		let views = [
			"/elysium/admin/views/elements.js",
			"/elysium/admin/views/DataFormat.js",
		
			"/elysium/admin/views/view/View.js",
			"/elysium/admin/views/view/View.css",
			
			"/elysium/admin/views/navigation/Navigation.js",
			"/elysium/admin/views/navigation/Navigation.css"
		];
		
		let loader = new ScriptLoader(views);
		loader.addListener(Event.COMPLETE,this.onReady,this);
	};
	
	 onReady(e){ 
	 	this.nav = new Navigation();
		this.addChild(this.nav);
		this.nav.addListener(NavigationEvent.LOGOUT,this.onLogout,this);
	   
	   	Conductor.addListener(AjaxEvent.RETURN,this.onCheckLogin,this);
	   
	 	var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onCheckLogin,this);
		ac.addListener(AjaxEvent.COMPLETE,this.onBegin,this);				
		ac.send({method:"User.isLoggedIn"});
	 };
	 
	 onLogout(e){
		this.loggedIn = false;
		Conductor.launch(["login"]);
		var ac = new Ajax(API);
		ac.send({method:"User.logOut"}); 
	 };
	 
	 onPulse(e){	
		this.pulseCount ++;
		if(this.pulseCount == 1500){
			this.pulseCount = 0;
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onCheckLogin,this);
			ac.send({method:"User.isLoggedIn"});
		};
	 };
	 
	 onCheckLogin(e){
		if(e.data && e.data.config && e.data.config.loggedIn){
			this.loggedIn = e.data.config.loggedIn;
		};
		if(this.currentView && !this.loggedIn && this.currentURL.params[0] != "login"){
			this.redirectedURL = this.currentURL;
			Conductor.launch(["login"]);
			var modal = new Modal();
			modal.text = "Oopsies, looks like your session expired, please log back in.";
			modal.addButton("Ok");
		};	
	 };
	 
	 onBegin(e){
		Window.addListener(WindowEvent.PULSE,this.onPulse,this);	
		Conductor.addListener(ConductorEvent.DEFAULT,this.onDefaultPage,this);
		Conductor.addListener(ConductorEvent.LAUNCH,this.onPageChange,this);
		Conductor.addListener(AjaxEvent.RETURN,this.onAjaxReturn,this);
		Conductor.addListener(AjaxEvent.SEND,this.onAjaxSend,this);      
		Conductor.enable(); 

    };
	
	onAjaxReturn(e){
		this.nav.removeLoading();
		if(e.data.errors && e.data.errors.indexOf("not_allowed") > -1){
			e.ajax.delay();
			while(this.loading > 0){
				this.onRemoveLoading();	
			};
			var modal = new Modal();
			modal.text = "Looks like you don't have permission to do this. Please contact your administrator.";
			modal.addButton("Ok");
		};
	};

	onAjaxSend(e){
		this.nav.addLoading();
	};
	
	 onDefaultPage(e){
		 if(!this.loggedIn){
       	 	Conductor.launch(["login"]);					
		 }else{
			Conductor.launch(["content"]); 
		 };
    };
	
	 onPageChange(e){
		 if(!this.loggedIn && e.params[0] != "login"){
			Conductor.launch(["login"]);
			return;  
		 };
        if(this.currentView && this.currentView.shutDown){
			this.currentView.shutDown();
			this.currentView = null;
		};
	 	this.currentURL = e;
	 
		if(e.params[0]== "login"){           
			  this.loadView(["/elysium/admin/views/login/Login.js","/elysium/admin/views/login/Login.css"]);
		};	
		
		if(e.params[0]== "home"){           
			  this.loadView(["/elysium/admin/views/home/Home.js","/elysium/admin/views/home/Home.css"]);
			  this.nav.active = "home";
		};		
		
		if(e.params[0]== "password"){           
			  this.loadView(["/elysium/admin/views/changePassword/ChangePassword.js","/elysium/admin/views/changePassword/ChangePassword.css"]);
			  this.nav.active = "password";
		};		
		
		if(e.params[0]== "settings"){           
			  this.loadView(["/elysium/admin/views/settings/Settings.js","/elysium/admin/views/settings/Settings.css"]);
			  this.nav.active = "settings";
		};		
		
		if(e.params[0]== "users"){           
			  this.loadView(["/elysium/admin/views/users/Users.js","/elysium/admin/views/users/Users.css"]);
			  this.nav.active = "users";
		};	
		
		if(e.params[0]== "editUser"){           
			  this.loadView(["/elysium/admin/views/editUser/EditUser.js","/elysium/admin/views/editUser/EditUser.css"]);
			  this.nav.active = "users";
		};
		
		if(e.params[0]== "editPage"){           
			  this.loadView(["/elysium/admin/views/editPage/EditPage.js","/elysium/admin/views/editPage/EditPage.css","/elysium/admin/views/contentListing/ContentListing.js","/elysium/admin/views/contentListing/ContentListing.css"]);
			  this.nav.active = "content";
		};	
		
		if(e.params[0]== "content"){           
			  this.loadView(["/elysium/admin/views/content/Content.js","/elysium/admin/views/content/Content.css"]);
			  this.nav.active = "content";
		};	
		
		if(e.params[0]== "apps"){           
			  this.loadView(["/elysium/admin/views/apps/Apps.js","/elysium/admin/views/apps/Apps.css"]);
			  this.nav.active = "apps";
		};	
		
		if(e.params[0]== "editApp"){           
			  this.loadView(["/elysium/admin/views/editApp/EditApp.js","/elysium/admin/views/editApp/EditApp.css"]);
			  this.nav.active = "apps";
		};		
		
		if(e.params[0]== "contentListing"){           
			  this.loadView(["/elysium/admin/views/contentListing/ContentListing.js","/elysium/admin/views/contentListing/ContentListing.css"]);
			  this.nav.active = "content";
		};		
		

		
    };  
	
	loadView(target){
		var loader = new ScriptLoader(target);
		loader.addListener(Event.COMPLETE,this.onViewLoaded,this);	
	};
	
	onViewLoaded (e){
		if(this.currentURL.params[0] == "login"){
			this.currentView = new Login();
			this.addChild(this.currentView);
			
			this.currentView.addListener(Event.COMPLETE,this.onLogin,this);
		};
		
		if(this.currentURL.params[0] == "home"){
			this.currentView = new Home();
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "apps"){
			this.currentView = new Apps();
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "editApp"){
			this.currentView = new EditApp(this.currentURL.params[1]);
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "password"){
			this.currentView = new ChangePassword();
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "settings"){
			this.currentView = new Settings();
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "users"){
			this.currentView = new Users();
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "content"){
			this.currentView = new Content();
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "contentListing"){
			this.currentView = new ContentListing(this.currentURL.params[1]);
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "editPage"){
			this.currentView = new EditPage(this.currentURL.params[1],this.currentURL.params[2]);
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "editUser"){
			this.currentView = new EditUser(this.currentURL.params[1]);
			this.addChild(this.currentView);
		};
		
		if(this.currentURL.params[0] == "login"){
			this.nav.loggedOut();	
		}else{
			this.nav.loggedIn();
		};
				
		
					
		window.scrollTo(0,0); 
	};
	
	onLogin(e){	
		this.loggedIn = true;	
		if(this.redirectedURL){
			Conductor.launch(this.redirectedURL.params);
		}else{
			this.onDefaultPage();
		};
	};
	
	addLoading (text){
		let loadingText = ["Tinkering...","Taking a nap...","Clearing dust bunnies...","Queueing tumbleweed...","Collecting lint...","Smelling flowers...","Stoking the fire..."];
    
        this.loading ++;
        if(!this.loadingModal){
            this.loadingModal = new Modal();
            if(text){
                this.loadingModal.text = text;
            }else{
                this.loadingModal.text = loadingText[Math.round(Math.random() * (loadingText.length-1))];
            };
        };
	};
	
	removeLoading (){
		setTimeout(this.onRemoveLoading.bind(this),500);
	};
	
	onRemoveLoading (){
		this.loading --;
        if(this.loading == 0 && this.loadingModal){
            this.loadingModal.shutDown();
            this.loadingModal = "";
        };
	};
	
	get scrollY(){
		if(this.currentView){
			return this.currentView.obj.scrollTop;
		}else{
			return 0;	
		};
	};	
};