function Settings(){ extend(View,this);
	
	var self = this;
	this.addClass("Settings");
	
	var error;
	var siteDescription;
	var siteTitle;
	
	this.Settings = function(){
		View.prototype.View.call(self);
		var header = new Header(1);
		header.text = "Settings";
		self.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"System.getSettings"});
		admin.addLoading();
	};
	
	var onLoad = function(e){
		admin.removeLoading();
		var dbVersionLabel = new Label();
		dbVersionLabel.text = "Version";
		self.add(dbVersionLabel);
		
		var dbVersion = new Paragraph();
		dbVersion.text = e.data.data.version;
		self.add(dbVersion);
		
		
		siteTitle = new StandardInput();
		siteTitle.text = "Site Title";
		siteTitle.value = e.data.data.site_title;
		self.add(siteTitle);
		
		var siteDescriptionLabel = new Label();
		siteDescriptionLabel.text = "Site Description";
		self.add(siteDescriptionLabel);
		
		siteDescription = new TextArea();
		siteDescription.value = e.data.data.site_description;
		self.add(siteDescription);
		onDescriptionChange(null);
		
		siteDescription.addListener(InputEvent.CHANGE,onDescriptionChange);
		
		var btn = new Button();
		btn.text = "Save";
		self.add(btn);
		btn.addListener(MouseEvent.CLICK,onSave);	
	};
	
	var onSave = function(e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onSaveComplete);
		ac.send({method:"System.saveSettings",site_title:siteTitle.value,site_description:siteDescription.value});
		admin.addLoading("saving..");
	};
	
	var onSaveComplete = function(e){		
		admin.removeLoading();
	};
	
	var onDescriptionChange = function(e){
		siteDescription.autoSize(9,700);
	};
	
	this.RESOLVE(Settings);
	
};