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

		var dbSize = new Label();
		dbSize.text = "Database Size";
		this.add(dbSize);
		
		this.dbSize = new Paragraph();
		this.add(this.dbSize);	

		var imgSize = new Label();
		imgSize.text = "Image Repository Size";
		this.add(imgSize);
		
		this.imgSize = new Paragraph();
		this.add(this.imgSize);	

		var cacheSize = new Label();
		cacheSize.text = "Image Cache Size";
		this.add(cacheSize);
		
		this.cacheSize = new Paragraph();
		this.cacheSize.text = this.imgSize.text = this.dbSize.text = "Calculating...";
		this.add(this.cacheSize);	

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
		
		var btn = new Button();
		btn.text = "Save";
		this.add(btn);
		btn.addListener(MouseEvent.CLICK,this.onSave,this);	

		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onSize,this);
		ac.send({method:"Application.getInstallInfo"});
	};

	onSize (e) {
		let size = 0;
		for(let i = 0; i < e.data.data.database.length; i++) {
			size += Number(e.data.data.database[i].size);			
		}
		this.dbSize.text = `${size}mb`;
		this.imgSize.text = e.data.data.images;
		this.cacheSize.text = e.data.data.cache;
	}
	
	onSave (e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onSaveComplete,this);
		ac.send({method:"System.saveSettings",site_title:"",site_description:"",cloudflare:this.cloudflare.value,cloudflare_email:this.cloudflareEmail.value});
		admin.addLoading("saving..");
	};
	
	onSaveComplete (e){		
		admin.removeLoading();
	};
	
};