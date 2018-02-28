var API = "/elysium/api.php";


function Admin(){ extend(Div,this);
	
	var self = this;
	self.addClass("Admin");
	var currentView;
	var currentURL = [];
	var redirectedURL;
    this.nav;
	var pulseCount = 0;
	var loadingModal;
	var loading = 0;
	
	var loggedIn = false;
	
	
	this.Admin = function(e){
		Body.addChild(self);
		
		var views = [
			"/elysium/admin/views/elements.js",
			"/elysium/admin/views/DataFormat.js",
		
			"/elysium/admin/views/view/View.js",
			"/elysium/admin/views/view/View.css",
			
			"/elysium/admin/views/navigation/Navigation.js",
			"/elysium/admin/views/navigation/Navigation.css"
		];
		
		var loader = new ScriptLoader(views);
		loader.addListener(Event.COMPLETE,onReady);
	};
	
	 var onReady = function(e){ 
	 	self.nav = new Navigation();
		self.addChild(self.nav);
		self.nav.addListener(NavigationEvent.LOGOUT,onLogout);
	   
	   	Conductor.addListener(AjaxEvent.RETURN,onCheckLogin);
	   
	 	var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onCheckLogin);
		ac.addListener(AjaxEvent.COMPLETE,onBegin);				
		ac.send({method:"User.isLoggedIn"});
	 };
	 
	 var onLogout = function(e){
		loggedIn = false;
		Conductor.launch(["login"]);
		var ac = new Ajax(API);
		ac.send({method:"User.logOut"}); 
	 };
	 
	 var onPulse = function(e){	
		pulseCount ++;
		if(pulseCount == 1500){
			pulseCount = 0;
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onCheckLogin);
			ac.send({method:"User.isLoggedIn"});
		};
	 };
	 
	 var onCheckLogin = function(e){
		if(e.data && e.data.config && e.data.config.loggedIn){
			loggedIn = e.data.config.loggedIn;
		};
		if(currentView && !loggedIn && currentURL.params[0] != "login"){
			redirectedURL = currentURL;
			Conductor.launch(["login"]);
			var modal = new Modal();
			modal.text = "Oopsies, looks like your session expired, please log back in.";
			modal.addButton("Ok");
		};	
	 };
	 
	 var onBegin = function(e){
		Window.addListener(WindowEvent.PULSE,onPulse);	
		Conductor.addListener(ConductorEvent.DEFAULT,onDefaultPage);
		Conductor.addListener(ConductorEvent.LAUNCH,onPageChange);
		Conductor.addListener(AjaxEvent.RETURN,onAjaxReturn);
		Conductor.enable();        
    };
	
	var onAjaxReturn = function(e){
		if(e.data.errors && e.data.errors.indexOf("not_allowed") > -1){
			e.ajax.delay();
			while(loading > 0){
				onRemoveLoading();	
			};
			var modal = new Modal();
			modal.text = "Looks like you don't have permission to do this. Please contact your administrator.";
			modal.addButton("Ok");
		};
	};
	
	 var onDefaultPage = function(e){
		 if(!loggedIn){
       	 	Conductor.launch(["login"]);					
		 }else{
			Conductor.launch(["home"]); 
		 };
    };
	
	 var onPageChange = function(e){
		 if(!loggedIn && e.params[0] != "login"){
			Conductor.launch(["login"]);
			return;  
		 };
        if(currentView && currentView.shutDown){
			currentView.shutDown();
			currentView = null;
		};
	 	currentURL = e;
	 
		if(e.params[0]== "login"){           
			  loadView(["/elysium/admin/views/login/Login.js","/elysium/admin/views/login/Login.css"]);
		};	
		
		if(e.params[0]== "home"){           
			  loadView(["/elysium/admin/views/home/Home.js","/elysium/admin/views/home/Home.css"]);
			  self.nav.active = "home";
		};		
		
		if(e.params[0]== "password"){           
			  loadView(["/elysium/admin/views/changePassword/ChangePassword.js","/elysium/admin/views/changePassword/ChangePassword.css"]);
			  self.nav.active = "password";
		};		
		
		if(e.params[0]== "settings"){           
			  loadView(["/elysium/admin/views/settings/Settings.js","/elysium/admin/views/settings/Settings.css"]);
			  self.nav.active = "settings";
		};		
		
		if(e.params[0]== "users"){           
			  loadView(["/elysium/admin/views/users/Users.js","/elysium/admin/views/users/Users.css"]);
			  self.nav.active = "users";
		};	
		
		if(e.params[0]== "editUser"){           
			  loadView(["/elysium/admin/views/editUser/EditUser.js","/elysium/admin/views/editUser/EditUser.css"]);
			  self.nav.active = "users";
		};
		
		if(e.params[0]== "editPage"){           
			  loadView(["/elysium/admin/views/editPage/EditPage.js","/elysium/admin/views/editPage/EditPage.css","/elysium/admin/views/contentListing/ContentListing.js","/elysium/admin/views/contentListing/ContentListing.css"]);
			  self.nav.active = "content";
		};	
		
		if(e.params[0]== "content"){           
			  loadView(["/elysium/admin/views/content/Content.js","/elysium/admin/views/content/Content.css"]);
			  self.nav.active = "content";
		};	
		
		if(e.params[0]== "apps"){           
			  loadView(["/elysium/admin/views/apps/Apps.js","/elysium/admin/views/apps/Apps.css"]);
			  self.nav.active = "apps";
		};	
		
		if(e.params[0]== "editApp"){           
			  loadView(["/elysium/admin/views/editApp/EditApp.js","/elysium/admin/views/editApp/EditApp.css"]);
			  self.nav.active = "apps";
		};		
		
		if(e.params[0]== "contentListing"){           
			  loadView(["/elysium/admin/views/contentListing/ContentListing.js","/elysium/admin/views/contentListing/ContentListing.css"]);
			  self.nav.active = "content";
		};		
		

		
    };  
	
	var loadView = function(target){
		var loader = new ScriptLoader(target);
		loader.addListener(Event.COMPLETE,onViewLoaded);	
	};
	
	var onViewLoaded = function(e){
		if(currentURL.params[0] == "login"){
			currentView = new Login();
			self.addChild(currentView);
			
			currentView.addListener(Event.COMPLETE,onLogin);
		};
		
		if(currentURL.params[0] == "home"){
			currentView = new Home();
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "apps"){
			currentView = new Apps();
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "editApp"){
			currentView = new EditApp(currentURL.params[1]);
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "password"){
			currentView = new ChangePassword();
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "settings"){
			currentView = new Settings();
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "users"){
			currentView = new Users();
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "content"){
			currentView = new Content();
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "contentListing"){
			currentView = new ContentListing(currentURL.params[1]);
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "editPage"){
			currentView = new EditPage(currentURL.params[1],currentURL.params[2]);
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "editUser"){
			currentView = new EditUser(currentURL.params[1]);
			self.addChild(currentView);
		};
		
		if(currentURL.params[0] == "login"){
			self.nav.loggedOut();	
		}else{
			self.nav.loggedIn();
		};
				
		
					
		window.scrollTo(0,0); 
	};
	
	var onLogin = function(e){	
		loggedIn = true;	
		if(redirectedURL){
			Conductor.launch(redirectedURL.params);
		}else{
			onDefaultPage();
		};
	};
	
	var loadingText = ["Tinkering...","Taking a nap...","Clearing dust bunnies...","Queueing tumbleweed...","Collecting lint...","Smelling flowers...","Stoking the fire...",'<i class="fa fa-hand-spock-o"></i>'];
	
	this.addLoading = function(text){
		loading ++;
		if(!loadingModal){
			loadingModal = new Modal();
			if(text){
				loadingModal.text = text;
			}else{
				loadingModal.text = loadingText[Math.round(Math.random() * (loadingText.length-1))];
			};
		};
	};
	
	this.removeLoading = function(){
		setTimeout(onRemoveLoading,500);
	};
	
	var onRemoveLoading = function(){
		loading --;
		if(loading == 0 && loadingModal){
			loadingModal.shutDown();
			loadingModal = "";
		};
	};
	
	self.GET_scrollY = function(){
		if(currentView){
			return currentView.obj.scrollTop;
		}else{
			return 0;	
		};
	};
	
	this.RESOLVE(Admin);
	
};