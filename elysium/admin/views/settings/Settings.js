class Settings extends View{
	
	constructor(){
		super();
		this.addClass("Settings");
	
		this.error;
		this.siteDescription;
		this.siteTitle;
	
		var header = new Header(1);
		header.text = "Settings";
		this.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"System.getSettings"});
		admin.addLoading();
	};
	
	onLoad (e){
		admin.removeLoading();
		var dbVersionLabel = new Label();
		dbVersionLabel.text = "Version";
		this.add(dbVersionLabel);
		
		var dbVersion = new Paragraph();
		dbVersion.text = e.data.data.version;
		this.add(dbVersion);
		
		
		this.siteTitle = new StandardInput();
		this.siteTitle.text = "Site Title";
		this.siteTitle.value = e.data.data.site_title;
		this.add(this.siteTitle);
		
		this.siteDescriptionLabel = new Label();
		this.siteDescriptionLabel.text = "Site Description";
		this.add(this.siteDescriptionLabel);
		
		this.siteDescription = new TextArea();
		this.siteDescription.value = e.data.data.site_description;
		this.add(this.siteDescription);
		this.onDescriptionChange(null);

		this.cloudflareLabel = new Label();
		this.cloudflareLabel.text = "Cloudflare Identifier";
		this.add(this.cloudflareLabel);

		this.cloudflare = new StandardInput();
		this.cloudflare.value = e.data.data.cloudflare;
		this.add(this.cloudflare);

		this.cloudflareEmailLabel = new Label();
		this.cloudflareEmailLabel.text = "Cloudflare Email";
		this.add(this.cloudflareEmailLabel);

		this.cloudflareEmail = new StandardInput();
		this.cloudflareEmail.value = e.data.data.cloudflare_email;
		this.add(this.cloudflareEmail);
		
		this.siteDescription.addListener(InputEvent.CHANGE,this.onDescriptionChange,this);
		
		var btn = new Button();
		btn.text = "Save";
		this.add(btn);
		btn.addListener(MouseEvent.CLICK,this.onSave,this);	
	};
	
	onSave (e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onSaveComplete,this);
		ac.send({method:"System.saveSettings",site_title:this.siteTitle.value,site_description:this.siteDescription.value,cloudflare:this.cloudflare.value,cloudflare_email:this.cloudflareEmail.value});
		admin.addLoading("saving..");
	};
	
	onSaveComplete (e){		
		admin.removeLoading();
	};
	
	onDescriptionChange (e){
		this.siteDescription.autoSize(9,700);
	};
};