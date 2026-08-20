
class EditPage extends View{
	
	constructor(targetApp,target){
		super(true);
		this.addClass("EditPage");
	
		this._id = target;
		if(!target){
			this._id = "";
		};
		this.data;
		this._app;
		this.appId = targetApp.split("-");
		this.restore;
		
		this.title;
		this.slug;
		this.published;
		this.fields = [];
		this.del;
		this.saveAndClose = false;
		this.saveAndCreate = false;
		
		this.autoSlug = true;
		this.slugPreset;
		this.crumbs;
		this.changeCount = -1;
		
		this.autoSaveEnabled = true;

		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onAppLoad,this);
		ac.send({method:"Application.getApp",target:this.appId[0]});
		
		this.addListener(FileEvent.DROP,function(e){},this);
	};
	
	get id (){
		return this._id;	
	};
	
	get app (){
		return this._app;	
	};

	set saved(target) {
		this._saved = target;

		if(this.saveAndClose) {
			this.saveButton.enabled = this.saveAndCreate.enabled = this.saveAndClose.enabled = !target;
		}

		if(target) {
			this.saveStatus.text = "Saved";
			this.saveStatus.removeClass("unsaved");
		} else {
			this.saveStatus.text= "Unsaved";
			this.saveStatus.addClass("unsaved");
		}
	}

	get saved() {
		return this._saved;
	}

	determinePublishedText() {
		this.published.text = this.published.value ? "Published" : "Not Published";
	}

	onAppLoad (e){
		this._app = e.data.data;
		
		this.crumbs = new OrderedList();
		this.crumbs.addClass("crumbs");
		this.add(this.crumbs);
		
		this.onCrumbsLoad(null);
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onCrumbsLoad,this);
		ac.send({method:"Application.makePageCrumbs",target:this.id});
		
		
		this.navigation = new Div();
		this.navigation.addClass("editNav");
		this.container.addChild(this.navigation);

		this.saveStatus = new Div();
		this.saveStatus.addClass("saveStatus");
		this.navigation.addChild(this.saveStatus);
		
		
		if(this.app.publish){
			this.published = new Switch();
			this.navigation.addChild(this.published);
			this.published.addListener(Event.CHANGE,this.onFieldChange,this);	
		};
		
		
		this.titleInput = new StandardInput();
		this.titleInput.text = "Title";
		this.titleInput.addListener(InputEvent.CHANGE,this.onTitleChange,this);
		this.add(this.titleInput);
		this.titleInput.addListener(InputEvent.CHANGE,this.onFieldChange,this);	
	
	
		if(this.app.page_slugs){
			this.slug = new SlugEditor(this.appId[0],this._id);
			this.slug.addListener(Event.CHANGE,this.onSlugChange,this);
			this.slug.addListener(Event.CHANGE,this.onFieldChange,this);	
			this.add(this.slug);
		};
		
		
		for(var i in e.data.data.fields){
			if(e.data.data.fields[i].type == "StaticText"){
				this.fields[i] = new StaticText();
				this.fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "SingleInput"){
				this.fields[i] = new SingleInput();
				this.fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "ImageUploader"){
				this.fields[i] = new ImageUploader(e.data.data.fields[i].settings);
				this.fields[i].text = i;
			}; 
			
			
			if(e.data.data.fields[i].type == "DocumentUploader"){
				this.fields[i] = new DocumentUploader(e.data.data.fields[i].settings);
				this.fields[i].text = i;
			}; 
			
			if(e.data.data.fields[i].type == "RichText"){
				this.fields[i] = new RichText();
				this.fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "SimpleText"){
				this.fields[i] = new RichText(true);
				this.fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "ImageGallery"){
				this.fields[i] = new ImageGallery(this,e.data.data.fields[i].settings);
				this.fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "CalendarPicker"){
				this.fields[i] = new CalendarPickerField(this);
				this.fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "DropDownList"){
				this.fields[i] = new DropDownListField(e.data.data.fields[i].settings);
				this.fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "SubApp"){
				this.fields[i] = new SubAppField(e.data.data.fields[i].settings,this.appId,this);
				this.fields[i].text = i;
			};
			
			if(this.fields[i]){	
				this.add(this.fields[i]);	
				this.fields[i].addListener(Event.CHANGE,this.onFieldChange,this);	
			};

			
		};		
		
		this.saveButton = new Button();
		this.saveButton.text = `<i class="fa fa-save" aria-hthis._idden="true"></i> Save`;
		this.navigation.addChild(this.saveButton);
		this.saveButton.addListener(MouseEvent.CLICK,this.onSaveAndKeepOpen,this);
		
		this.saveAndClose = new Button();
		this.saveAndClose.text = `<i class="fa fa-save" aria-hthis._idden="true"></i> Save/Close`;
		this.navigation.addChild(this.saveAndClose);
		this.saveAndClose.addListener(MouseEvent.CLICK,this.onSaveAndClose,this);
		
		this.saveAndCreate = new Button();
		this.saveAndCreate.text = `<i class="fa fa-save" aria-hthis._idden="true"></i> Save/Create`;
		this.navigation.addChild(this.saveAndCreate);
		this.saveAndCreate.addListener(MouseEvent.CLICK,this.onSaveAndCreate,this);
		
		this.restore = new Button();
		this.restore.text = '<i class="fa fa-history" aria-hthis._idden="true"></i> Restore';
		
		this.restore.addListener(MouseEvent.CLICK,this.onRestore,this);
		
		this.del = new Button();
		this.del.text = '<i class="fa fa-trash" aria-hthis._idden="true"></i> Delete';
		this.del.addClass("delete");
		this.del.addListener(MouseEvent.CLICK,this.onDelete,this);
		
		if(this._id != ""){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onPageLoad,this);
			ac.send({method:"Application.getPage",target:this._id});
			this.autoSlug = false;
			this.navigation.addChild(this.del);
			this.navigation.addChild(this.restore);
		}else{
			this.show();
		};
		
		if(this.appId.length > 1){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onSlugPresetLoad,this);
			ac.send({method:"Application.getPage",target:this.appId[this.appId.length-1]});
		};	

		this.saved = true;	
		this.determinePublishedText();
	};
	
	onRestore (e){
		new HistoryListing(this._id,this.appId, this.data);	
	};
	
	onFieldChange (e){
		this.saved = false;
		this.determinePublishedText();
	};	
	
	onCrumbsLoad (e){
		this.listingPath = [];
		if(e && e.data.data.length > 0) {
			this.listingPath = ["contentListing", e.data.data[0].application];
		} else {
			if(this.appId.length > 1) {
				this.listingPath = ["editPage",this.appId[this.appId.length-2],this.appId[this.appId.length-1]]
			} else {
				this.listingPath = ["contentListing", this.appId[0]];
			}
		}
		
		this.crumbs.text = `
			<li><a href='#!/${this.listingPath.join("/")}'>Listing</a></li>
			${
				e ? e.data.data.map((item)=> {
						return `<li><a title='${item.title}' href='#!/editPage/${item.url}'>${Strings.limit(item.title, 10)}</a></li>`;
				}).join("") : ""
			}
		`;	

		if(e && e.data.data.length > 1) {
			this.listingPath = ['editPage', e.data.data[e.data.data.length-2].url]
		}
		
	};
	
	onSlugPresetLoad (e){
		this.slugPreset = e.data.data.slug;	
	};
	
	constructAppId (){
		var target = "";
		for(var i = 1;i<this.appId.length-1;i++){
			if(target != ""){
				target += "-";	
			};
			target += this.appId[i];
		};
		return target;	
	};
	
	onSaveAndClose (e){
		this.saveAndClose = true;
		this.saveAndCreate = false;
		this.onSave(null);
	};
	
	onSaveAndKeepOpen (e){
		this.saveAndClose = false;
		this.saveAndCreate = false;
		this.onSave(null);
	};
	
	onSaveAndCreate (e){
		this.saveAndClose = false;
		this.saveAndCreate = true;
		this.onSave(null);
	};
	
	//Autosave triggers history save instead of normal save. Auto defines it as having been done automatically or in response to a normal save completion
	onSave (e,autosave,auto){		
		var errors = false;
		if(!autosave){
			this.titleInput.error = "";
			if(this.title.value == ""){
				errors = true;
				this.titleInput.error = "A page must have a this.title";
			};
			
			if(this.app.page_slugs){
				if(!this.slug.valid){
					errors = true;
				};
			};
		};
		
		if(!errors){			
			var d = {title:this.titleInput.value,app:this.appId[0],id:this._id,method:"Application.savePage",autosave:autosave,auto:auto};
			if(this.app.page_slugs){
				d.slug = this.slug.value	
			};
			var f = {}
			if(this.published){
				if(this.published.value){
					d.published = 1;
				}else{
					d.published = 0;
				};
			};
			for(var i in this.fields){
				f[i] = this.fields[i].value;
			};
			d.fields = f;
			if(this.appId.length > 1){
				d.parent = this.appId[this.appId.length-1];	
			};
			var ac = new Ajax(API);			
			if(!autosave){
				ac.addListener(AjaxEvent.COMPLETE,this.onSaveComplete,this);
				admin.addLoading("saving..");
			};
			ac.send(d);
		};
	};
	
	onSaveComplete (e){
		admin.removeLoading();
		this.onSave(null,true,false);
		
		this.changeCount = -1;
		//Window.removeListener(WindowEvent.PULSE,this.onChangeTimer);	
		if(this.saveAndClose){
			this.returnToListing();
			return;
		};
		if(this.saveAndCreate){
			var c = window.location.href.split("#!")[1].split("/");
			c.shift();
			if(c.length > 2){
				c.pop();
			};
			Conductor.launch(c);
			return;	
		};
		if(this._id == ""){
			Conductor.launch(["editPage",this.appId.join("-"),e.data.data]);	
		}else{
			this._id = e.data.data;
			this.navigation.addChild(this.del);
			this.navigation.addChild(this.restore);
		};

		this.saved = true;
		
	};
	
	onDelete (e){
		var modal = new Modal();
		modal.text = "Are you sure you want to this.delete this page?";
		var btn = modal.addButton("Ok");
		modal.addButton("Cancel");
		btn.addListener(MouseEvent.CLICK, this.onDeleteConfirm, this);
	};
	
	onDeleteConfirm (e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onDeleteComplete,this);
		ac.send({method:"Application.deletePage",app:this.appId[0],page:this._id});
		admin.addLoading();
	};
	
	onDeleteComplete (e){
		admin.removeLoading();
		this.returnToListing();		
	};
	
	returnToListing (){
		Conductor.launch(this.listingPath);
	};
	
	onSlugChange (e){
		this.autoSlug = false;
	};
	
	onTitleChange (e){
		if(this.app.page_slugs){
			if(this.autoSlug){
				let str = this.titleInput.value.toLowerCase().replace(/ /g,'-').replace(/[^\w-]+/g,'');
				if(this.slugPreset){
					str = this.slugPreset + "/" + str;	
				};
				if(this.app.slug != "" && this.app.slug != "null" && !this.slugPreset){
					this.slug.value = this.app.slug + "/" + str;
				}else{
					this.slug.value = str;
				};
			};
		};
	};
	
	onPageLoad (e){
		this.show();
		this.data = e.data.data;		

		if(this.data.parent && this.appId.length === 1) {
			this.appId.push(`${this.data.parent}`);
		}
		
		if(this.app.page_slugs){
			if(this.data.published == 1){
				this.slug.enabled = false;
			};
		};
		
		this.titleInput.value = this.data.title;
		if(this.app.page_slugs){
			this.slug.value = this.data.slug;
		};
		
		for(var i in this.data.content){
			if(this.fields[i]){
				this.fields[i].value = this.data.content[i];
			};
		};
		
		if(this.published){
			this.published.value = new Boolean(this.data.published);
		};

		this.determinePublishedText();
		
	};
	
	shutDown (e){
		//Window.removeListener(WindowEvent.PULSE,this.onChangeTimer);	
		super.shutDown();		
	};
};

class SubAppField extends Div{ 
	
	constructor(subapp,url,parent){
		super()
		this.addClass("SubAppField");
		
		this.label;
		this.input;
		this.subapp = subapp;
		this.url = url;
		this.parent = parent;
		
		this.listing;
		this.items = [];

		this.label = new Label();
		this.addChild(this.label);	
		
		var note = new Paragraph();
		this.addChild(note);
		note.text = "Note: Sub pages are individually saved when they are edited.<br />The save buttons on this page have no impact on them";		
		
		if(this.parent.id && this.parent.id != ""){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
			ac.send({method:"Application.getListing",target:this.subapp,sub:this.parent.id});
		}else{
			this.listing = new Div();
			this.listing.addClass("listing");
			this.addChild(this.listing);
			this.listing.text = '<p><i class="fa fa-minus-circle" aria-hidden="true"></i> Sub pages can\'t be created until a new page has been saved.</p>';
		};
	};	
	
	onLoad (e){		
		var create = new Button();
		create.text = '<i class="fa fa-file" aria-hidden="true"></i> Add New';
		this.addChild(create);
		create.addListener(MouseEvent.CLICK,this.onCreate,this);
		
		this.listing = new Div();
		this.listing.addClass("listing");
		this.addChild(this.listing);
		
		for(var i = 0;i<e.data.data.listing.length;i++){
			var u = this.url;
			if(this.url.length > 1){
				u = u.splice(1);	
			};
			
			var temp = new ContentListingItem(e.data.data.listing[i],this.subapp+"-"+u.join("-")+"-"+this.parent.id,this.parent.app.publish,[]);
			this.listing.addChild(temp);	
			this.items.push(temp);
			temp.addListener(Event.CHANGE,this.onSequenceChange,this);
			temp.addListener(Event.COMPLETE,this.onSequenceComplete,this);
			temp.addListener(Event.CLEAR,this.onClear,this);
		};
	};
	
	onClear (e){
		for(var i = 0;i<this.items.length;i++){
			if(e.target == this.items[i]){
				if(this.items[i].obj.parentNode){
					this.items[i].obj.parentNode.removeChild(this.items[i].obj);
				};	
				this.items[i].clearListeners();
				this.items.splice(i,1);	
			};
		};
	};
	
	onSequenceComplete (e){
		var d = [];
		for(var i = 0;i<this.items.length;i++){
			d.push(this.items[i].data.id);
		};
		var ac = new Ajax(API);
		ac.send({method:"Application.setSequence",pages:d,app:this.subapp});
	};
	
	onSequenceChange (e){
		var newList = [];
		var added = false;
		for(var i = 0;i<this.items.length;i++){	
			if((Window.mouseY + this.parent.scrollY) < (this.items[i].coordinates.y + this.parent.scrollY)){
				if(!added){
					newList.push(e.target);
					added = true;
				};
			};
			if(this.items[i] != e.target){
				newList.push(this.items[i]);				
			};
		};
		if(!added){
			newList.push(e.target);
		};
		for(i = 0;i<newList.length;i++){
			this.listing.addChild(newList[i]);
			newList[i].sequence = i;
		};
		this.items = newList;
	};
	
	onCreate (e){
		var u = this.url;
		if(this.url.length > 1){
			u = u.splice(1);	
		};
		Conductor.launch(["editPage",this.subapp+"-"+u.join("-")+"-"+this.parent.id]);	
	};
	
	set value (target){
		
	};
	
	get value (){
		
	};
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};
};

class DropDownListField extends Div{
	
	constructor(settings){
		super();
		this.addClass("DropDownListField");
		
		this.label;
		this.input;
		this.settings = settings;
	
		this.label = new Label();
		this.addChild(this.label);
		
		this.input = new DropDownList();
		this.input.options = settings;
		this.input.defaultText = "";		
		this.addChild(this.input);
		this.onInputChange(null);		
		this.input.addListener(Event.CHANGE,this.onInputChange,this);
	};
	
	onInputChange (e){
		if(e){
			this.dispatch(new Event(Event.CHANGE,this));
		};
	};
	
	set value (target){
		if(this.settings[target]){
			this.input.value = target;
		}else{
			for(var i in this.settings){
				this.input.value = i;
				break;	
			};	
		};
		this.onInputChange(null);
	};
	
	get value (){
		return this.input.value;
	};
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};
};

class CalendarPickerField extends Div{
	
	constructor(){
		super();
		this.addClass("CalendarPickerField");
	
		this.label;
		this.input;
	
		this.label = new Label();
		this.addChild(this.label);
		
		this.input = new CalendarPicker();
		this.addChild(this.input);
		this.onInputChange(null);		
		this.input.addListener(Event.CHANGE,this.onInputChange,this);
	};
	
	onInputChange (e){
		if(e){
			this.dispatch(new Event(Event.CHANGE,this));
		};
	};
	
	set value (target){
		this.input.value = target;
		this.onInputChange(null);
	};
	
	get value (){
		return this.input.value;
	};
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};
};




class StaticText extends Div{

	constructor(){
		super();
		this.addClass("StaticText");
	
		this.label = new Label();
		this.addChild(this.label);
		
		this.input = new TextArea();
		this.addChild(this.input);
		this.onInputChange(null);		
		this.input.addListener(InputEvent.CHANGE,this.onInputChange,this);
	};
	
	onInputChange (e){
		this.input.autoSize(9,680);
		if(e){
			this.dispatch(new Event(Event.CHANGE,this));
		};
	};
	
	set value (target){
		this.input.value = target;
		this.onInputChange(null);
	};
	
	get value (){
		return this.input.value;
	};
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};	
};



class RichText extends Div{
	
	constructor(simple){
		super();
		this.addClass("RichText");
		
		this.label;
		this.input;
		this._id = "s"+Math.round(Math.random()*100000000);
		this.simple = simple;
		this._value;

		this.label = new Label();
		this.addChild(this.label);
		
		this.input = new TextArea();
		this.input.obj.id = this.input.obj.name = this._id;
		this.addChild(this.input);
		this.input.obj.style.display = "none";
		this.onInputChange(null);		

		this.scrollEvent = this.onScroll.bind(this);

		setTimeout(this.onLaunch.bind(this),200);
	};
	
	onLaunch (e){
		if(!this.simple){
			CKEDITOR.replace(this._id,{
				customConfig: '/elysium/admin/ckeditor/config.js',
				on: {
			        instanceReady: this.onReady.bind(this),
			        change: this.onInputChange.bind(this)
			    },
			    autoGrow_minHeight: 300,
				allowedContent:
			'h1 h2 h3 p blockquote strong em li ul ol;' +
			'a[!href];' +
			'img(left,right){width,height}[!src,alt,width,height];' +
			'del ins'
			});
		}else{
			CKEDITOR.replace(this._id,{
				customConfig: '/elysium/admin/ckeditor/config.js',
				allowedContent:'p strong em',
				removeButtons: 'SpecialChar,PasteFromWord,Paste,Format,RemoveFormat',
				on: {
			        instanceReady: this.onReady.bind(this),
			        change: this.onInputChange.bind(this)
			    }			
			});
			

		};
	};
	
	onReady (e){
		this.controls = this.obj.querySelector(".cke_top");
		this.body = this.obj.querySelector(`#cke_${this._id}`);
		this.view = this.obj.parentNode.parentNode;

		if(CKEDITOR.instances[this._id]){
			CKEDITOR.instances[this._id].setData(this._value);
		};

		if(!this.simple) {
			this.upload = new Base();
			this.upload.make("image-upload");
			this.upload.text = "Image";
			this.controls.appendChild(this.upload.obj);
			this.upload.addListener(MouseEvent.CLICK, this.onBrowse, this)
		}


		this.view.addEventListener('scroll', this.scrollEvent);

		//Wait half a second because stupid CKEDITOR doesn't dispatch change events immediatly when setData is called. 
		setTimeout(() => {this.ready = true;}, 500)
		
	};

	onBrowse (e){
		if(this.upload.text === "Image") {
			var browser = new FileBrowser();
			browser.addListener(Event.CHANGE,this.onBrowseSelect,this);
			browser.browse();
		}
	};
	
	onBrowseSelect (e){
		this.onSelect(e.target);
	};
	
	onSelect (fileList){

		this.types = ["image/jpeg","image/jpg"];
		this.maxSize = 2*10485760;
		this.method = "System.uploadImage";
		this.imageMode = true;

		var file = fileList[0];
		if(this.types.indexOf(file.type) == -1){			
			var valid = "";
			for(var i = 0;i<this.types.length;i++){				
				if(valid != ""){ 
					if(i == this.types.length -1){
						valid += " and ";
					}else{
						valid += ", ";	
					};
				};
				if(this.labels[this.types[i]]){
					valid += this.labels[this.types[i]];
				}else{
					valid += this.types[i];	
				};
			};			
			var modal = new Modal();			
			modal.text = "\"" + file.name + "\" is not a valid file type. Please try again.<br /><br />The file you tried to upload was \""+file.type+".\"<br /><br /> Accepted types are "+valid;
			modal.addButton("Ok");
			this.onFileOut(null);
		}else if(file.size > this.maxSize){
			var modal = new Modal();
			modal.text = "\"" + file.name + "\" is larger than 20mb, please try again with a smaller file";
			modal.addButton("Ok");
			this.onFileOut(null);
		}else{
			this.beginUpload(fileList);
		};
	};
	
	beginUpload (fileList){		
		var uploader = new FileUploader();
		uploader.addListener(Event.PROGRESS,this.onProgress,this);
		uploader.addListener(Event.COMPLETE,this.onComplete,this);
		uploader.send(fileList,API,{method:this.method});
	};
	
	onProgress (e){
		this.upload.text = `${Math.round( e.target.dataUploaded / e.target.totalData * 100)}%`;
	};
	
	onComplete (e){
		this.upload.text = "Image";
		const src = e.target[0].data.data.file;
		CKEDITOR.instances[this._id].insertHtml(`<img src="${src}?width=400&height=350" />`);
	};

	onScroll (e) {
		let y = this.coordinates.y;
		if(y < 0) {
			let pos = Math.abs(y);
			let height = this.body.offsetHeight;
			let controlsHeight = this.controls.offsetHeight;

			if(pos > height - controlsHeight) {
				pos = height - controlsHeight;
			}

			this.controls.style.top = `${pos}px`;		
		} else {
			this.controls.style.top = "0px";
		}
	}
	
	onInputChange (e){
		if(this.ready){
			this.dispatch(new Event(Event.CHANGE,this));
		};
	};
	
	set value (target){
		const tar = this.swapImageSize(target, 400, 350);
		this._value = tar;
		this.input.value = tar;
		if(CKEDITOR.instances[this._id]){
			CKEDITOR.instances[this._id].setData(tar);
		};
		this.onInputChange(null);
	};
	
	get value (){		
		if(CKEDITOR.instances[this._id]){
			var d = CKEDITOR.instances[this._id].getData();
			return this.swapImageSize(d, 2000, 2000);
		}else{
			return this.swapImageSize(this.input.value, 2000, 2000);
		};
	};

	swapImageSize(val,w,h) {
		return val.replace(/\?width=([\w\W]+?) \/>/g, `?width=${w}&height=${h}" />`);
	}
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};
};



class SingleInput extends Div{
	
	constructor(){
		super();
		this.addClass("SingleInput");
		
		this.label = new Label();
		this.addChild(this.label);
		
		this.input = new Input();
		this.addChild(this.input);	
		this.input.addListener(InputEvent.CHANGE,this.onInputChange,this);
	};
	
	onInputChange (e){
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	set value (target){
		this.input.value = target;
	};
	
	get value (){
		return this.input.value;
	};
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};
};


class ImageUploader extends Div{
	
	constructor(settings){
		super();
		this.addClass("ImageUploader");
	
		this.label;
		this.input;
		this._value;
		this._percent = 0;
		this.bar;
		this._uploading = false;
		this.imageHolder;
		this.image;
		
		this.settings = settings
		
		this.types = ["image/jpeg","image/png","image/gif","image/jpg"];
		this.maxSize = 2*10485760;
		this.method = "System.uploadImage";
		this.imageMode = true;
		
		this.labels = {
			"image/jpeg": "jpg",
			"image/png": "png",
			"image/gif": "gif",
			"image/jpg": "jpeg",
			"application/pdf": "pdf",
			"application/msword":"doc",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"docx"		
		};

		this.label = new Label();
		this.addChild(this.label);
		
		if(this.settings){
			this.types = this.settings.types;		
		};
		
		this.input = new Div();
		this.input.addClass("input");
		this.addChild(this.input);
		this.value = "";
		
		this.input.addListener(FileEvent.OVER,this.onFileOver,this);
		this.input.addListener(FileEvent.OUT,this.onFileOut,this);
		this.input.addListener(FileEvent.DROP,this.onFileDrop,this);
		this.input.addListener(MouseEvent.CLICK,this.onBrowse,this);
		this.onFileOut(null);
	};
	
	onFileOver (e){
		if(!this._uploading && this._value == ""){
			this.input.addClass("input-over");
			this.input.text = "Drop to begin upload";	
		};
	};
	
	onFileOut (e){
		if(!this._uploading || !e){
			if(this._value == ""){
				this.input.removeClass("input-over");
				this.input.text = "Drop file here or click to browse";
			};
		};
	};
	
	onFileDrop (e){
		if(!this._uploading  && this._value == ""){
			this.onFileOut(null);
			this.onSelect(e.files);
		};
	};
	
	onBrowse (e){
		var browser = new FileBrowser();
		browser.addListener(Event.CHANGE,this.onBrowseSelect,this);
		browser.browse();
	};
	
	onBrowseSelect (e){
		this.onSelect(e.target);
	};
	
	onSelect (fileList){
		var file = fileList[0];
		if(this.types.indexOf(file.type) == -1){			
			var valid = "";
			for(var i = 0;i<this.types.length;i++){				
				if(valid != ""){ 
					if(i == this.types.length -1){
						valid += " and ";
					}else{
						valid += ", ";	
					};
				};
				if(this.labels[this.types[i]]){
					valid += this.labels[this.types[i]];
				}else{
					valid += this.types[i];	
				};
			};			
			var modal = new Modal();			
			modal.text = "\"" + file.name + "\" is not a valid file type. Please try again.<br /><br />The file you tried to upload was \""+file.type+".\"<br /><br /> Accepted types are "+valid;
			modal.addButton("Ok");
			this.onFileOut(null);
		}else if(file.size > this.maxSize){
			var modal = new Modal();
			modal.text = "\"" + file.name + "\" is larger than 20mb, please try again with a smaller file";
			modal.addButton("Ok");
			this.onFileOut(null);
		}else{
			this.beginUpload(fileList);
		};
	};
	
	beginUpload (fileList){
		this.input.text = "";
		this.bar = new Div();
		this.bar.addClass("bar");
		this.input.addChild(this.bar);		
		this.percent =  0;
		this.uploading = true;	
		this.errors = false;
		
		var uploader = new FileUploader();
		uploader.addListener(Event.PROGRESS,this.onProgress,this);
		uploader.addListener(Event.COMPLETE,this.onComplete,this);
		uploader.addListener(Event.ERROR,this.onError,this);
		uploader.send(fileList,API,{method:this.method});
	};
	
	onProgress (e){
		this.percent = e.target.dataUploaded / e.target.totalData;
	};
	
	onComplete (e){
		this.input.removeClass("input-over");
		if(e.target) {	
			this.value = e.target[0].data.data.file;
		}	
		this.dispatch(new Event(Event.CHANGE,this));
		if(this.errors) {
			var modal = new Modal();			
			modal.text = "One or more files failed to upload due to network errors.";
			modal.addButton("Ok");
		}
	};

	onError(e) {
		this.errors = true;
	}
	
	set uploading (target){
		this._uploading = true;
	};
	
	get uploading (){
		return this._uploading;
	};
	
	set percent (target){
		this._percent = target;
		if(this.bar){
			this.bar.width = this.input.width * target;
		};
	};
	
	get percent (){
		return this._percent;
	};
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};
	
	set value (target){
		if(target != this._value){
			this._value = target;
			
			if(target != ""){
				if(this.input.obj.parentNode){
					this.removeChild(this.input);
				};				
			
				this.imageHolder = new Div();
				this.imageHolder.addClass("imageHolder");
				this.addChild(this.imageHolder);
					
				if(this.imageMode){		
					var loader = new Image();
					loader.onload = this.onImageLoad.bind(this);
					loader.src = target + "?width=950&height=54";
					
								
					this.image = new Img();				
					this.imageHolder.addChild(this.image);	
					this.image.addListener(MouseEvent.CLICK,this.onThumb,this);
				}else{
					this.imageHolder.opacity = 1;	
					
					
					var url = new Button();
					url.text = "<i class='fa fa-link'></i>";
					this.imageHolder.addChild(url);
					url.addListener(MouseEvent.CLICK,this.onUrl,this);
					
					var p  = target.split("/");
					
					var div = new Div();
					div.addClass("name");
					div.text = p[p.length-1];
					this.imageHolder.addChild(div);
				};
				
				var btn = new Button();
				btn.text = "X";
				this.imageHolder.addChild(btn);
				btn.addListener(MouseEvent.CLICK,this.onClear,this);
			}else{
				if(this.imageHolder && this.imageHolder.obj.parentNode){
					this.removeChild(this.imageHolder);
					this.imageHolder = null;
				};
				this.addChild(this.input);
				this.onFileOut(null);
			};		
		};
	};
	
	onUrl (e){
		window.open(this.value,'_blank');
	};
	
	onThumb (e){
		new LightBox(this._value);
	};
	
	onImageLoad (e){
		this.image.src = e.target.src;
		this.imageHolder.opacity = 1;
	};
	
	onClear (e){
		this.value = "";
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	get value (){
		return this._value;
	};
};

class DocumentUploader extends ImageUploader{

	constructor(settings){
		super();
		this.addClass("DocumentUploader");

		this.types = settings.types;
		this.maxSize = settings.maxSize;
		this.method = "System.uploadDocument";
		this.imageMode = false;	
	};
};


class ImageGallery extends Div{ 
	
	constructor(parent,settings){
		super();
		this.addClass("ImageGallery");
		
		this.label;
		this.add;
		this.container;
		this.parent = parent;
		
		this.items = [];
		
		this.settings = settings;
		this.types = ["image/jpeg","image/png","image/jpg","image/gif"];
		
		this.labels = {
			"image/jpeg": "jpg",
			"image/png": "png",
			"image/gif": "gif",
			"image/jpg": "jpeg"	
		};
	
		this.label = new Label();
		this.addChild(this.label);
		
		this.container = new Div();
		this.addChild(this.container);
		
		if(this.settings){
			this.types = this.settings.types;	
		};
		
		this.add = new Div();
		this.add.addClass("add");
		this.addChild(this.add);
		this.add.addListener(FileEvent.OVER,this.onFileOver,this);
		this.add.addListener(FileEvent.OUT,this.onFileOut,this);
		this.add.addListener(FileEvent.DROP,this.onFileDrop,this);
		this.add.addListener(MouseEvent.CLICK,this.onBrowse,this);
		this.onFileOut(null);
	};
	
	onFileOver (e){		
		this.add.addClass("add-over");
		this.add.text = "Drop to begin upload";		
	};
	
	onFileOut (e){
		if(!e){			
			this.add.removeClass("add-over");
			this.add.text = "Drop image here or click to browse";		
		};
	};
	
	onFileDrop (e){				
		this.onFileOut(null);		
		this.onSelect(e.files);	
	};
	
	onBrowse (e){
		var browser = new FileBrowser();
		browser.addListener(Event.CHANGE,this.onBrowseSelect,this);
		browser.browse(true);
	};
	
	onBrowseSelect (e){
		this.onSelect(e.target);
	};
	
	onSelect (fileList){		
		for(var i = 0;i<fileList.length;i++){
			var file = fileList[i];
			if(this.types.indexOf(file.type) == -1){
				var valid = "";
				for(var i = 0;i<this.types.length;i++){				
					if(valid != ""){ 
						if(i == this.types.length -1){
							valid += " and ";
						}else{
							valid += ", ";	
						};
					};
					if(this.labels[this.types[i]]){
						valid += this.labels[this.types[i]];
					}else{
						valid += this.types[i];	
					};
				};			
				var modal = new Modal();			
				modal.text = "\"" + file.name + "\" is not a valid file type. Please try again.<br /><br />The file you tried to upload was \""+file.type+".\"<br /><br /> Accepted this.types are "+valid;
				modal.addButton("Ok");
				this.onFileOut(null);
				return;
			}else if(file.size > 2*10485760){
				var modal = new Modal();
				modal.text = "\"" + file.name + "\" is larger than 20mb, please try again with a smaller file";
				modal.addButton("Ok");
				this.onFileOut(null);
				return;
			};	
		};
		
		var temp = new ImageGalleryItem(fileList);
		temp.addListener(Event.CLEAR,this.onDelete,this);
		temp.addListener(Event.ADD,this.onAdditionalFiles,this);
		temp.addListener(Event.CHANGE,this.onSequenceChange,this);
		this.items.push(temp);
		this.container.addChild(temp);
	};
	
	onAdditionalFiles (e){
		for(var i = 0;i < e.target.length;i++){
			var temp = new ImageGalleryItem();
			temp.addListener(Event.CLEAR,this.onDelete,this);
			temp.addListener(Event.CHANGE,this.onSequenceChange,this);
			this.items.push(temp);
			this.container.addChild(temp);
			temp.value = e.target[i];
		};	
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	onDelete (e){
		for(var i = 0;i<this.items.length;i++){
			if(this.items[i] == e.target){
				this.items.splice(i,1);
				break;
			};
		};
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	set text (target){
		this.label.text = target;
	};
	
	get text (){
		return this.label.text;
	};
	
	set value (target){
		this.items = [];
		this.container.text = "";
		for(var i = 0;i < target.length;i++){
			var temp = new ImageGalleryItem();
			temp.addListener(Event.CLEAR,this.onDelete,this);
			temp.addListener(Event.CHANGE,this.onSequenceChange,this);
			this.items.push(temp);
			this.container.addChild(temp);
			temp.value = target[i];
		};
	};
	
	onSequenceChange (e){
		var newList = [];
		var added = false;
		
		for(var i = 0;i<this.items.length;i++){
			if(Window.mouseY < (this.items[i].coordinates.y)){
				if(!added){
					newList.push(e.target);
					added = true;
				};
			};
			if(this.items[i] != e.target){
				newList.push(this.items[i]);				
			};
		};
		if(!added){
			newList.push(e.target);
		};
		for(i = 0;i<newList.length;i++){
			this.container.addChild(newList[i]);
		};
		this.items = newList;
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	get value (){
		var d = [];
		for(var i = 0;i < this.items.length;i++){
			d.push(this.items[i].value);
		};
		return d;		
	};
};


class ImageGalleryItem extends Div{ 
	
	constructor(fileList,index){
		super();
		this.addClass("ImageGalleryItem");
		
		this.files = fileList;
		this.bar;
		this.container;
		
		this._percent = 0;
		this.image;
		this.thumb;
		this._value;
	
		if(this.files){
			var uploader = new FileUploader();
			uploader.addListener(Event.PROGRESS,this.onProgress,this);
			uploader.addListener(Event.COMPLETE,this.onComplete,this);
			uploader.send(fileList,API,{method:"System.uploadImage"});
			
			this.bar = new Div();
			this.bar.addClass("bar");
			this.addChild(this.bar);
		};
	};
	
	onProgress (e){		
		this.percent = e.target.dataUploaded / e.target.totalData;	
	};
	
	onComplete (e){
		console.log("dong", e);
		this.bar.opacity = 0;
		this.bar.addListener(TransitionEvent.COMPLETE,this.onBarGone,this);
		if(e.target.length >= 1){
			this.value = e.target[0].data.data.file;
			var add = [];
			for(var i = 1;i<e.target.length;i++){
				add.push(e.target[i].data.data.file);	
			};
			this.dispatch(new Event(Event.ADD,add));
		};
	};
	
	set value (target){		
		if(!this.container){			
			this._value = target;
			this.container = new Div();		
			this.addChild(this.container);
			this.thumb = new Div();
			this.thumb.addClass("image");
			this.container.addChild(this.thumb);
			
			var name = new Div();
			name.addClass("name");
			name.text = target;
			this.container.addChild(name);			
			
			var del = new Button();
			del.text = "X";
			this.container.addChild(del);
			del.addListener(MouseEvent.CLICK,this.onDel,this);
			
			var sequence = new Button();
			sequence.addClass("sequence");
			sequence.text = '<i class="fa fa-bars"></i>';
			this.container.addChild(sequence);
			this.container.obj.draggable = false;	
			
			this.image = new Image();
			this.image.onload = this.onImageLoad.bind(this);
			this.image.src = target + "?width=211&height=231";
			
			sequence.enableDrag();
			sequence.drag = this;
			sequence.addListener(MouseEvent.DRAG_START,this.onDrag,this);
			sequence.addListener(MouseEvent.DRAG_END,this.onDragEnd,this);
			sequence.addListener(MouseEvent.DRAG_MOVE,this.onDragMove,this);
		};
	};
	
	onDragMove (e){
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	onDrag (e){
		this.opacity = 0.2;
		e.delta.style.zIndex = 500;
		e.delta.style.border = "1px solid #EEE";
	};
	
	onDragEnd (e){
		this.opacity = 1;
		this.dispatch(new Event(Event.COMPLETE,this));
	};
	
	
	onDel (e){
		var modal = new Modal();
		modal.text = "Are you sure you want to remove this this.image?";
		modal.addButton("Ok").addListener(MouseEvent.CLICK,this.onDelConfirm,this);
		modal.addButton("Cancel");
	};
	
	onDelConfirm (e){
		this.dispatch(new Event(Event.CLEAR,this));
		this.opacity = 0;
		this.addListener(TransitionEvent.COMPLETE,this.onDeleted,this);
	};
	
	onDeleted (e){
		this.removeListener(TransitionEvent.COMPLETE,this.onDeleted);
		if(this.obj.parentNode){
			this.obj.parentNode.removeChild(this.obj);
		};
	};
	
	get value (){
		return this._value;
	};
	
	onImageLoad (e){
		var img = new Img();
		this.thumb.addChild(img);
		img.src = this.image.src;
		
		var scale = 1;
		
		scale = 54/this.image.width;
		if(this.image.height * scale < 54){
			scale = 54/this.image.height;
		};
		
		img.width = this.image.width * scale;
		img.height = this.image.height * scale;
		
		img.x = this.thumb.width/2 - img.width/2;
		img.y= this.thumb.height/2 - img.height/2;
		
		this.thumb.opacity = 1;
		img.addListener(MouseEvent.CLICK,this.onThumb,this);
	};
	
	onThumb (e){
		new LightBox(this._value);
	};
	
	onBarGone (e){
		this.addChild(this.container);
		this.removeChild(this.bar);
	};
	
	get percent (){
		return this._percent;
	};
	
	set percent (target){
		this._percent = target;
		if(this.bar){
			this.bar.width = this.width * target;
		};
	};
};

class HistoryListing extends Modal{ 

	constructor(id,app, data){
		super();
		this.top = true;

		this.addClass("HistoryListing");
		
		this._id = id;
		this.dropDown;
		this.app = app;
		this.data = data;
		
		this.text = "Loading History...";	
				
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"Application.getHistory",target:id});
	};
	
	onLoad (e){
		this.text = 'Restore to previous version.';
		
		if(e.data.data.length > 0){
			var d = {};
			for(var i = 0;i<e.data.data.length;i++){
				//hid: added to front of id so the dropdown is in correct order.
				if(e.data.data[i].auto === "1"){
					d["hid:"+e.data.data[i].id] = '<em><i class="fa fa-magic" aria-hidden="true"></i> '+DataFormat.localizedDate(e.data.data[i].time) + " " +DataFormat.localizedTime(e.data.data[i].time) + " (" + e.data.data[i].username + ")</em>";
				}else{
					d["hid:"+e.data.data[i].id] = '<i class="fa fa-history" aria-hidden="true"></i> '+DataFormat.localizedDate(e.data.data[i].time) + " " +DataFormat.localizedTime(e.data.data[i].time)+ " (" + e.data.data[i].username + ")";
				};
			};
	
			this.dropDown = new DropDownList(false,Body);
			this.dropDown.options = d;
			this.content.addChild(this.dropDown);
			this.dropDown.value = "hid:"+e.data.data[0].id;
			
			if(this.data.slug !== "null") {
				this.addButton("Preview").addListener(MouseEvent.CLICK,this.onPreview,this);
			}
			this.addButton("Restore").addListener(MouseEvent.CLICK,this.onRestore,this);
		}else{
			this.text = "No previous versions found";	
		};
		this.addButton("Cancel");	
	};

	onPreview (e){
		const url = `${this.data.slug || "/"}?rev=${this.value}`;
		window.open(url);
	}

	get value() {
		return this.dropDown.value.replace("hid:","");
	}
	
	onRestore (e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onRestoreComplete,this);
		ac.send({method:"Application.restoreHistory",target:this.value});
		
		admin.addLoading("Restoring...");
		this.shutDown();
	};
	
	onRestoreComplete (e){
		admin.removeLoading();	
		Conductor.launch(["editPage",this.app.join("-"),this._id]);
	};
};


	