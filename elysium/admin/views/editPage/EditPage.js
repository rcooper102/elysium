
function EditPage(targetApp,target){ extend(View,this);
	
	var self = this;
	self.addClass("EditPage");
	
	var id = target;
	if(!target){
		id = "";
	};
	var data;
	var app;
	var appId = targetApp.split("-");
	var restore;
	
	var title;
	var slug;
	var published;
	var fields = [];
	var del;
	var saveAndClose = false;
	var saveAndCreate = false;
	
	var autoSlug = true;
	var slugPreset;
	var crumbs;
	var changeCount = -1;
	
	var autoSaveEnabled = true;
	
	this.EditPage = function(){
		View.prototype.View.call(self);
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onAppLoad);
		ac.send({method:"Application.getApp",target:appId[0]});
		admin.addLoading();
		
		self.addListener(FileEvent.DROP,function(e){});
	};
	
	self.GET_id = function(){
		return id;	
	};
	
	self.GET_app = function(){
		return app;	
	};
	
	var onAppLoad = function(e){
		admin.removeLoading();
		app = e.data.data;
		
		var header = new Header(1);
		header.text = app.title + " Editor";
		self.add(header);
		
		crumbs = new OrderedList();
		crumbs.addClass("crumbs");
		self.add(crumbs);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onCrumbsLoad);
		ac.send({method:"Application.makeSubCrumbs",target:appId.join("-")});
		admin.addLoading();
		
		
		if(app.publish){
			published = new Switch();
			published.text = "Published";
			self.add(published);
		};
		
		
		title = new StandardInput();
		title.text = "Title";
		title.addListener(InputEvent.CHANGE,onTitleChange);
		self.add(title);
		title.addListener(InputEvent.CHANGE,onFieldChange);	
	
	
		if(app.page_slugs){
			slug = new SlugEditor(appId[0],id);
			slug.addListener(Event.CHANGE,onSlugChange);
			slug.addListener(Event.CHANGE,onFieldChange);	
			self.add(slug);
		};
		
		
		for(var i in e.data.data.fields){
			if(e.data.data.fields[i].type == "StaticText"){
				fields[i] = new StaticText();
				fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "SingleInput"){
				fields[i] = new SingleInput();
				fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "ImageUploader"){
				fields[i] = new ImageUploader(e.data.data.fields[i].settings);
				fields[i].text = i;
			}; 
			
			
			if(e.data.data.fields[i].type == "DocumentUploader"){
				fields[i] = new DocumentUploader(e.data.data.fields[i].settings);
				fields[i].text = i;
			}; 
			
			if(e.data.data.fields[i].type == "RichText"){
				fields[i] = new RichText();
				fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "SimpleText"){
				fields[i] = new RichText(true);
				fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "ImageGallery"){
				fields[i] = new ImageGallery(self,e.data.data.fields[i].settings);
				fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "CalendarPicker"){
				fields[i] = new CalendarPickerField(self);
				fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "DropDownList"){
				fields[i] = new DropDownListField(e.data.data.fields[i].settings);
				fields[i].text = i;
			};
			
			if(e.data.data.fields[i].type == "SubApp"){
				fields[i] = new SubAppField(e.data.data.fields[i].settings,appId,self);
				fields[i].text = i;
			};
			
			if(fields[i]){	
				self.add(fields[i]);	
				fields[i].addListener(Event.CHANGE,onFieldChange);	
			};
		};		
		
		var save = new Button();
		save.text = "Save";
		self.add(save);
		save.addListener(MouseEvent.CLICK,onSaveAndKeepOpen);
		
		var saveAndClose = new Button();
		saveAndClose.text = "Save & Close";
		self.add(saveAndClose);
		saveAndClose.addListener(MouseEvent.CLICK,onSaveAndClose);
		
		var saveAndCreate = new Button();
		saveAndCreate.text = "Save & Create";
		self.add(saveAndCreate);
		saveAndCreate.addListener(MouseEvent.CLICK,onSaveAndCreate);
		
		restore = new Button();
		restore.text = '<i class="fa fa-history" aria-hidden="true"></i>';
		
		restore.addListener(MouseEvent.CLICK,onRestore);
		
		del = new Button();
		del.text = "Delete";
		del.addListener(MouseEvent.CLICK,onDelete);
		
		if(id != ""){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onPageLoad);
			ac.send({method:"Application.getPage",target:id});
			autoSlug = false;
			self.add(del);
			self.add(restore);
			admin.addLoading();
		};
		
		if(appId.length > 1){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onSlugPresetLoad);
			ac.send({method:"Application.getPage",target:appId[appId.length-1]});
			admin.addLoading();
		};		
	};
	
	var onRestore = function(e){
		new HistoryListing(id,appId);	
	};
	
	var onFieldChange = function(e){
		if(id && autoSaveEnabled){
			if(changeCount === -1){
				Window.addListener(WindowEvent.PULSE,onChangeTimer);
			};
			changeCount = 0;
		};
	};
	
	var onChangeTimer = function(e){
		changeCount ++;
		if(changeCount > 50){
			changeCount = -1;
			Window.removeListener(WindowEvent.PULSE,onChangeTimer);	
			onSave(null,true,true);
			autoSaveEnabled = false;
			setTimeout(onAutoSaveEnable,15000);
		};
	};
	
	var onAutoSaveEnable = function(e){
		autoSaveEnabled = true;	
	};
	
	var onCrumbsLoad = function(e){
		crumbs.text = e.data.data.join("");
		admin.removeLoading();	
	};
	
	onSlugPresetLoad = function(e){
		slugPreset = e.data.data.slug;	
		admin.removeLoading();
	};
	
	this.constructAppId = function(){
		var target = "";
		for(var i = 1;i<appId.length-1;i++){
			if(target != ""){
				target += "-";	
			};
			target += appId[i];
		};
		return target;	
	};
	
	var onSaveAndClose = function(e){
		saveAndClose = true;
		saveAndCreate = false;
		onSave(null);
	};
	
	var onSaveAndKeepOpen = function(e){
		saveAndClose = false;
		saveAndCreate = false;
		onSave(null);
	};
	
	var onSaveAndCreate = function(e){
		saveAndClose = false;
		saveAndCreate = true;
		onSave(null);
	};
	
	//Autosave triggers history save instead of normal save. Auto defines it as having been done automatically or in response to a normal save completion
	var onSave = function(e,autosave,auto){		
		var errors = false;
		if(!autosave){
			title.error = "";
			if(title.value == ""){
				errors = true;
				title.error = "A page must have a title";
			};
			
			if(app.page_slugs){
				if(!slug.valid){
					errors = true;
				};
			};
		};
		
		if(!errors){			
			var d = {title:title.value,app:appId[0],id:id,method:"Application.savePage",autosave:autosave,auto:auto};
			if(app.page_slugs){
				d.slug = slug.value	
			};
			var f = {}
			if(published){
				if(published.value){
					d.published = 1;
				}else{
					d.published = 0;
				};
			};
			for(var i in fields){
				f[i] = fields[i].value;
			};
			d.fields = f;
			if(appId.length > 1){
				d.parent = appId[appId.length-1];	
			};
			var ac = new Ajax(API);			
			if(!autosave){
				ac.addListener(AjaxEvent.COMPLETE,onSaveComplete);
				admin.addLoading("saving..");
			};
			ac.send(d);
		};
	};
	
	var onSaveComplete = function(e){
		admin.removeLoading();
		onSave(null,true,false);
		
		changeCount = -1;
		Window.removeListener(WindowEvent.PULSE,onChangeTimer);	
		if(saveAndClose){
			returnToListing();
			return;
		};
		if(saveAndCreate){
			var c = window.location.href.split("#!")[1].split("/");
			c.shift();
			if(c.length > 2){
				c.pop();
			};
			Conductor.launch(c);
			return;	
		};
		if(id == ""){
			Conductor.launch(["editPage",appId.join("-"),e.data.data]);	
		}else{
			id = e.data.data;
			self.add(del);
			self.add(restore);
		};
		
	};
	
	var onDelete = function(e){
		var modal = new Modal();
		modal.text = "Are you sure you want to delete this page?";
		var btn = modal.addButton("Ok");
		modal.addButton("Cancel");
		btn.addListener(MouseEvent.CLICK, onDeleteConfirm);
	};
	
	var onDeleteConfirm = function(e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onDeleteComplete);
		ac.send({method:"Application.deletePage",app:appId[0],page:id});
		admin.addLoading();
	};
	
	var onDeleteComplete = function(e){
		admin.removeLoading();
		returnToListing();		
	};
	
	var returnToListing = function(){
		var c = Selector.get(".EditPage .crumbs a");
		c = c[c.length-1].obj.href.split("#!")[1].split("/");
		c.shift();
		Conductor.launch(c);
	};
	
	var onSlugChange = function(e){
		autoSlug = false;
	};
	
	var onTitleChange = function(e){
		if(app.page_slugs){
			if(autoSlug){
				str = title.value .toLowerCase().replace(/ /g,'-').replace(/[^\w-]+/g,'');
				if(slugPreset){
					str = slugPreset + "/" + str;	
				};
				if(app.slug != "" && app.slug != "null" && !slugPreset){
					slug.value = app.slug + "/" + str;
				}else{
					slug.value = str;
				};
			};
		};
	};
	
	var onPageLoad = function(e){
		admin.removeLoading();
		data = e.data.data;
		
		if(app.page_slugs){
			if(data.published == 1){
				slug.enabled = false;
			};
		};
		
		title.value = data.title;
		if(app.page_slugs){
			slug.value = data.slug;
		};
		
		for(var i in data.content){
			if(fields[i]){
				fields[i].value = data.content[i];
			};
		};
		
		if(published){
			published.value = new Boolean(data.published);
		};
		
	};
	
	this.shutDown = function(e){
		Window.removeListener(WindowEvent.PULSE,onChangeTimer);	
		View.prototype.shutDown.call(this);			
	};
	
	this.RESOLVE(EditPage);
	
};

function SubAppField(subapp,url,parent){ extend(Div,this);
	
	var self = this;
	self.addClass("SubAppField");
	
	var label;
	var input;
	var subapp = subapp;
	var url = url;
	var parent = parent;
	
	var listing;
	var items = [];
	
	this.SubAppField = function(){
		label = new Label();
		self.addChild(label);	
		
		var note = new Paragraph();
		self.addChild(note);
		note.text = "Note: Sub pages are individually saved when they are edited.<br />The save buttons on this page have no impact on them";		
		
		if(parent.id && parent.id != ""){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onLoad);
			ac.send({method:"Application.getListing",target:subapp,sub:parent.id});
		}else{
			listing = new Div();
			listing.addClass("listing");
			self.addChild(listing);
			listing.text = '<p><i class="fa fa-minus-circle" aria-hidden="true"></i> Sub pages can\'t be created until a new page has been saved.</p>';
		};
	};	
	
	var onLoad = function(e){		
		var create = new Button();
		create.text = '<i class="fa fa-file" aria-hidden="true"></i> Add New';
		self.addChild(create);
		create.addListener(MouseEvent.CLICK,onCreate);
		
		listing = new Div();
		listing.addClass("listing");
		self.addChild(listing);
		
		for(var i = 0;i<e.data.data.listing.length;i++){
			var u = url;
			if(url.length > 1){
				u = u.splice(1);	
			};
			
			var temp = new ContentListingItem(e.data.data.listing[i],subapp+"-"+u.join("-")+"-"+parent.id,parent.app.publish,[]);
			listing.addChild(temp);	
			items.push(temp);
			temp.addListener(Event.CHANGE,onSequenceChange);
			temp.addListener(Event.COMPLETE,onSequenceComplete);
			temp.addListener(Event.CLEAR,onClear);
		};
	};
	
	var onClear = function(e){
		for(var i = 0;i<items.length;i++){
			if(e.target == items[i]){
				if(items[i].obj.parentNode){
					items[i].obj.parentNode.removeChild(items[i].obj);
				};	
				items[i].clearListeners();
				items.splice(i,1);	
			};
		};
	};
	
	var onSequenceComplete = function(e){
		var d = [];
		for(var i = 0;i<items.length;i++){
			d.push(items[i].data.id);
		};
		var ac = new Ajax(API);
		ac.send({method:"Application.setSequence",pages:d,app:subapp});
	};
	
	var onSequenceChange = function(e){
		var newList = [];
		var added = false;
		for(var i = 0;i<items.length;i++){			
			if(Window.mouseY < (items[i].coordinates.y-parent.scrollY)){
				if(!added){
					newList.push(e.target);
					added = true;
				};
			};
			if(items[i] != e.target){
				newList.push(items[i]);				
			};
		};
		if(!added){
			newList.push(e.target);
		};
		for(i = 0;i<newList.length;i++){
			listing.addChild(newList[i]);
			newList[i].sequence = i;
		};
		items = newList;
	};
	
	var onCreate = function(e){
		var u = url;
		if(url.length > 1){
			u = u.splice(1);	
		};
		Conductor.launch(["editPage",subapp+"-"+u.join("-")+"-"+parent.id]);	
	};
	
	this.SET_value = function(target){
		
	};
	
	this.GET_value = function(){
		
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.RESOLVE(SubAppField);
	
};

function DropDownListField(settings){ extend(Div,this);
	
	var self = this;
	self.addClass("DropDownListField");
	
	var label;
	var input;
	var settings
	
	this.DropDownListField = function(){
		label = new Label();
		self.addChild(label);
		
		input = new DropDownList();
		input.options = settings;
		input.defaultText = "";		
		self.addChild(input);
		onInputChange(null);		
		input.addListener(Event.CHANGE,onInputChange);
	};
	
	var onInputChange = function(e){
		if(e){
			self.dispatch(new Event(Event.CHANGE,self));
		};
	};
	
	this.SET_value = function(target){
		if(settings[target]){
			input.value = target;
		}else{
			for(var i in settings){
				input.value = i;
				break;	
			};	
		};
		onInputChange(null);
	};
	
	this.GET_value = function(){
		return input.value;
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.RESOLVE(DropDownListField);
	
};

function CalendarPickerField(){ extend(Div,this);
	
	var self = this;
	self.addClass("CalendarPickerField");
	
	var label;
	var input;
	var images;
	
	this.CalendarPickerField = function(){
		label = new Label();
		self.addChild(label);
		
		input = new CalendarPicker();
		self.addChild(input);
		onInputChange(null);		
		input.addListener(Event.CHANGE,onInputChange);
	};
	
	var onInputChange = function(e){
		if(e){
			self.dispatch(new Event(Event.CHANGE,self));
		};
	};
	
	this.SET_value = function(target){
		input.value = target;
		onInputChange(null);
	};
	
	this.GET_value = function(){
		return input.value;
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.RESOLVE(CalendarPickerField);
	
};




function StaticText(){ extend(Div,this);
	
	var self = this;
	self.addClass("StaticText");
	
	var label;
	var input;
	var images;
	
	this.StaticText = function(){
		label = new Label();
		self.addChild(label);
		
		input = new TextArea();
		self.addChild(input);
		onInputChange(null);		
		input.addListener(InputEvent.CHANGE,onInputChange);
	};
	
	var onInputChange = function(e){
		input.autoSize(9,680);
		if(e){
			self.dispatch(new Event(Event.CHANGE,self));
		};
	};
	
	this.SET_value = function(target){
		input.value = target;
		onInputChange(null);
	};
	
	this.GET_value = function(){
		return input.value;
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.RESOLVE(StaticText);
	
};



function RichText(simple){ extend(Div,this);
	
	var self = this;
	self.addClass("RichText");
	
	var label;
	var input;
	var id = "s"+Math.round(Math.random()*100000000);
	var simple = simple;
	var _value;
	
	this.RichText = function(){
		label = new Label();
		self.addChild(label);
		
		input = new TextArea();
		input.obj.id = input.obj.name = id;
		self.addChild(input);
		input.obj.style.display = "none";
		onInputChange(null);		
		setTimeout(onLaunch,200);
	};
	
	var onLaunch = function(e){
		if(!simple){
			CKEDITOR.replace(id,{
				customConfig: '/elysium/admin/ckeditor/config.js',
				allowedContent:
			'h1 h2 h3 p blockquote strong em li ul ol;' +
			'a[!href];' +
			'img(left,right){width,height}[!src,alt,width,height];' +
			'del ins'
			});
		}else{
			CKEDITOR.replace(id,{
				customConfig: '/elysium/admin/ckeditor/config.js',
				allowedContent:'p strong em',
				removeButtons: 'Source,SpecialChar,PasteFromWord,Paste,Format,RemoveFormat'			
			});
			

		};
		setTimeout(refreshValue,200);
	};
	
	var refreshValue = function(e){
		if(CKEDITOR.instances[id]){
			CKEDITOR.instances[id].setData(_value);
		};
	};
	
	var onInputChange = function(e){		
		if(e){
			self.dispatch(new Event(Event.CHANGE,self));
		};
	};
	
	this.SET_value = function(target){
		_value = target;
		input.value = target;
		if(CKEDITOR.instances[id]){
			CKEDITOR.instances[id].setData(target);
		};
		onInputChange(null);
	};
	
	this.GET_value = function(){		
		if(CKEDITOR.instances[id]){
			var d = CKEDITOR.instances[id].getData();
			return d;
		}else{
			return input.value;
		};
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.RESOLVE(RichText);
	
};



function SingleInput(){ extend(Div,this);
	
	var self = this;
	self.addClass("SingleInput");
	
	var label;
	var input;
	
	this.SingleInput = function(){
		label = new Label();
		self.addChild(label);
		
		input = new Input();
		self.addChild(input);	
		input.addListener(InputEvent.CHANGE,onInputChange);
	};
	
	var onInputChange = function(e){
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	this.SET_value = function(target){
		input.value = target;
	};
	
	this.GET_value = function(){
		return input.value;
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.RESOLVE(SingleInput);
	
};


function ImageUploader(settings){ extend(Div,this);
	
	var self = this;
	self.addClass("ImageUploader");
	
	var label;
	var input;
	var _value;
	var _percent = 0;
	var bar;
	var _uploading = false;
	var imageHolder;
	var image;
	
	var settings = settings
	
	this.types = ["image/jpeg","image/png","image/gif","image/jpg"];
	this.maxSize = 10485760;
	this.method = "System.uploadImage";
	this.imageMode = true;
	
	var labels = {
		"image/jpeg": "jpg",
		"image/png": "png",
		"image/gif": "gif",
		"image/jpg": "jpeg",
		"application/pdf": "pdf",
		"application/msword":"doc",
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"docx"		
	};
	
	
	this.ImageUploader = function(){
		label = new Label();
		self.addChild(label);
		
		if(settings){
			this.types = settings.types;		
		};
		
		input = new Div();
		input.addClass("input");
		self.addChild(input);
		self.value = "";
		
		input.addListener(FileEvent.OVER,onFileOver);
		input.addListener(FileEvent.OUT,onFileOut);
		input.addListener(FileEvent.DROP,onFileDrop);
		input.addListener(MouseEvent.CLICK,onBrowse);
		onFileOut(null);
	};
	
	var onFileOver = function(e){
		if(!_uploading && _value == ""){
			input.addClass("input-over");
			input.text = "Drop to begin upload";	
		};
	};
	
	var onFileOut = function(e){
		if(!_uploading || !e){
			if(_value == ""){
				input.removeClass("input-over");
				input.text = "Drop image here or click to browse";
			};
		};
	};
	
	var onFileDrop = function(e){
		if(!_uploading  && _value == ""){
			onFileOut(null);
			onSelect(e.files);
		};
	};
	
	var onBrowse = function(e){
		var browser = new FileBrowser();
		browser.addListener(Event.CHANGE,onBrowseSelect);
		browser.browse();
	};
	
	var onBrowseSelect = function(e){
		onSelect(e.target);
	};
	
	var onSelect = function(fileList){
		var file = fileList[0];
		if(self.types.indexOf(file.type) == -1){			
			var valid = "";
			for(var i = 0;i<self.types.length;i++){				
				if(valid != ""){ 
					if(i == self.types.length -1){
						valid += " and ";
					}else{
						valid += ", ";	
					};
				};
				if(labels[self.types[i]]){
					valid += labels[self.types[i]];
				}else{
					valid += self.types[i];	
				};
			};			
			var modal = new Modal();			
			modal.text = "\"" + file.name + "\" is not a valid file type. Please try again.<br /><br />The file you tried to upload was \""+file.type+".\"<br /><br /> Accepted types are "+valid;
			modal.addButton("Ok");
			onFileOut(null);
		}else if(file.size > self.maxSize){
			var modal = new Modal();
			modal.text = "\"" + file.name + "\" is larger than 10mb, please try again with a smaller file";
			modal.addButton("Ok");
			onFileOut(null);
		}else{
			beginUpload(fileList);
		};
	};
	
	var beginUpload = function(fileList){
		input.text = "";
		bar = new Div();
		bar.addClass("bar");
		input.addChild(bar);		
		self.percent =  0;
		self.uploading = true;	
		
		var uploader = new FileUploader();
		uploader.addListener(Event.PROGRESS,onProgress);
		uploader.addListener(Event.COMPLETE,onComplete);
		uploader.send(fileList,API,{method:self.method});
	};
	
	var onProgress = function(e){
		self.percent = e.target.dataUploaded / e.target.totalData;
	};
	
	var onComplete = function(e){
		input.removeClass("input-over");		
		self.value = e.target[0].data.data.file		
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	this.SET_uploading = function(target){
		_uploading = true;
	};
	
	this.GET_uploading = function(){
		return _uploading;
	};
	
	this.SET_percent = function(target){
		_percent = target;
		if(bar){
			bar.width = input.width * target;
		};
	};
	
	this.GET_percent = function(){
		return _percent;
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.SET_value = function(target){
		if(target != _value){
			_value = target;
			
			if(target != ""){
				if(input.obj.parentNode){
					self.removeChild(input);
				};				
			
				imageHolder = new Div();
				imageHolder.addClass("imageHolder");
				self.addChild(imageHolder);
					
				if(this.imageMode){		
					var loader = new Image();
					loader.onload = onImageLoad;
					loader.src = target + "?width=950&height=54";
					
								
					image = new Img();				
					imageHolder.addChild(image);	
					image.addListener(MouseEvent.CLICK,onThumb);
				}else{
					imageHolder.opacity = 1;	
					
					
					var url = new Button();
					url.text = "<i class='fa fa-link'></i>";
					imageHolder.addChild(url);
					url.addListener(MouseEvent.CLICK,onUrl);
					
					var p  = target.split("/");
					
					var div = new Div();
					div.addClass("name");
					div.text = p[p.length-1];
					imageHolder.addChild(div);
				};
				
				var btn = new Button();
				btn.text = "X";
				imageHolder.addChild(btn);
				btn.addListener(MouseEvent.CLICK,onClear);
			}else{
				if(imageHolder && imageHolder.obj.parentNode){
					self.removeChild(imageHolder);
					imageHolder = null;
				};
				self.addChild(input);
				onFileOut(null);
			};		
		};
	};
	
	var onUrl = function(e){
		window.open(self.value,'_blank');
	};
	
	var onThumb = function(e){
		new LightBox(_value);
	};
	
	var onImageLoad = function(e){
		image.src = e.target.src;
		imageHolder.opacity = 1;
	};
	
	var onClear = function(e){
		self.value = "";
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	this.GET_value = function(){
		return _value;
	};
	
	this.RESOLVE(ImageUploader);
	
};

function DocumentUploader(settings){ extend(ImageUploader,this);

	var self = this;
	this.addClass("DocumentUploader");
	
	var settings = settings;
	
	this.DocumentUploader = function(){
		ImageUploader.prototype.ImageUploader.call(this);
		this.types = settings.types;
		this.maxSize = settings.maxSize;
		this.method = "System.uploadDocument";
		this.imageMode = false;
		
	};
	
	this.RESOLVE(DocumentUploader);
};


function ImageGallery(parent,settings){ extend(Div,this);
	
	var self = this;
	this.addClass("ImageGallery");
	
	var label;
	var add;
	var container;
	this.parent = parent;
	
	var items = [];
	
	var settings = settings;
	var types = ["image/jpeg","image/png","image/jpg","image/gif"];
	
	var labels = {
		"image/jpeg": "jpg",
		"image/png": "png",
		"image/gif": "gif",
		"image/jpg": "jpeg"	
	};
	
	
	this.ImageGallery = function(){
		label = new Label();
		self.addChild(label);
		
		container = new Div();
		self.addChild(container);
		
		if(settings){
			types = settings.types;	
		};
		
		add = new Div();
		add.addClass("add");
		self.addChild(add);
		add.addListener(FileEvent.OVER,onFileOver);
		add.addListener(FileEvent.OUT,onFileOut);
		add.addListener(FileEvent.DROP,onFileDrop);
		add.addListener(MouseEvent.CLICK,onBrowse);
		onFileOut(null);
	};
	
	var onFileOver = function(e){		
		add.addClass("add-over");
		add.text = "Drop to begin upload";		
	};
	
	var onFileOut = function(e){
		if(!e){			
			add.removeClass("add-over");
			add.text = "Drop image here or click to browse";		
		};
	};
	
	var onFileDrop = function(e){				
		onFileOut(null);		
		onSelect(e.files);	
	};
	
	var onBrowse = function(e){
		var browser = new FileBrowser();
		browser.addListener(Event.CHANGE,onBrowseSelect);
		browser.browse(true);
	};
	
	var onBrowseSelect = function(e){
		onSelect(e.target);
	};
	
	var onSelect = function(fileList){		
		for(var i = 0;i<fileList.length;i++){
			var file = fileList[i];
			if(types.indexOf(file.type) == -1){
				var valid = "";
				for(var i = 0;i<types.length;i++){				
					if(valid != ""){ 
						if(i == types.length -1){
							valid += " and ";
						}else{
							valid += ", ";	
						};
					};
					if(labels[types[i]]){
						valid += labels[types[i]];
					}else{
						valid += types[i];	
					};
				};			
				var modal = new Modal();			
				modal.text = "\"" + file.name + "\" is not a valid file type. Please try again.<br /><br />The file you tried to upload was \""+file.type+".\"<br /><br /> Accepted types are "+valid;
				modal.addButton("Ok");
				onFileOut(null);
				return;
			}else if(file.size > 10485760){
				var modal = new Modal();
				modal.text = "\"" + file.name + "\" is larger than 10mb, please try again with a smaller file";
				modal.addButton("Ok");
				onFileOut(null);
				return;
			};	
		};
		
		var temp = new ImageGalleryItem(fileList);
		temp.addListener(Event.CLEAR,onDelete);
		temp.addListener(Event.ADD,onAdditionalFiles);
		temp.addListener(Event.CHANGE,onSequenceChange);
		items.push(temp);
		container.addChild(temp);
	};
	
	var onAdditionalFiles = function(e){
		for(var i = 0;i < e.target.length;i++){
			var temp = new ImageGalleryItem();
			temp.addListener(Event.CLEAR,onDelete);
			temp.addListener(Event.CHANGE,onSequenceChange);
			items.push(temp);
			container.addChild(temp);
			temp.value = e.target[i];
		};	
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	var onDelete = function(e){
		for(var i = 0;i<items.length;i++){
			if(items[i] == e.target){
				items.splice(i,1);
				break;
			};
		};
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	this.SET_text = function(target){
		label.text = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.SET_value = function(target){
		items = [];
		container.text = "";
		for(var i = 0;i < target.length;i++){
			var temp = new ImageGalleryItem();
			temp.addListener(Event.CLEAR,onDelete);
			temp.addListener(Event.CHANGE,onSequenceChange);
			items.push(temp);
			container.addChild(temp);
			temp.value = target[i];
		};
	};
	
	var onSequenceChange = function(e){
		var newList = [];
		var added = false;
		
		for(var i = 0;i<items.length;i++){
			if(Window.mouseY < (items[i].coordinates.y-self.parent.scrollY)){
				if(!added){
					newList.push(e.target);
					added = true;
				};
			};
			if(items[i] != e.target){
				newList.push(items[i]);				
			};
		};
		if(!added){
			newList.push(e.target);
		};
		for(i = 0;i<newList.length;i++){
			container.addChild(newList[i]);
		};
		items = newList;
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	this.GET_value = function(){
		var d = [];
		for(var i = 0;i < items.length;i++){
			d.push(items[i].value);
		};
		return d;		
	};
	
	this.RESOLVE(ImageGallery);
};


function ImageGalleryItem(fileList,index){ extend(Div,this);
	
	var self = this;
	self.addClass("ImageGalleryItem");
	
	var files = fileList;
	var bar;
	var container;
	
	var _percent = 0;
	var image;
	var thumb;
	var _value;
	
	this.ImageGalleryItem = function(){
		if(files){
			var uploader = new FileUploader();
			uploader.addListener(Event.PROGRESS,onProgress);
			uploader.addListener(Event.COMPLETE,onComplete);
			uploader.send(fileList,API,{method:"System.uploadImage"});
			
			bar = new Div();
			bar.addClass("bar");
			self.addChild(bar);
		};
	};
	
	var onProgress = function(e){		
		self.percent = e.target.dataUploaded / e.target.totalData;	
	};
	
	var onComplete = function(e){		
		TweenLite.to(bar.obj,0.5,{opacity:0,onComplete:onBarGone});
		self.value = e.target[0].data.data.file;
		if(e.target.length > 1){
			var add = [];
			for(var i = 1;i<e.target.length;i++){
				add.push(e.target[i].data.data.file);	
			};
			self.dispatch(new Event(Event.ADD,add));
		};
	};
	
	this.SET_value = function(target){		
		if(!container){			
			_value = target;
			container = new Div();		
			self.addChild(container);
			thumb = new Div();
			thumb.addClass("image");
			container.addChild(thumb);
			
			var name = new Div();
			name.addClass("name");
			name.text = target;
			container.addChild(name);			
			
			var del = new Button();
			del.text = "X";
			container.addChild(del);
			del.addListener(MouseEvent.CLICK,onDel);
			
			var sequence = new Button();
			sequence.addClass("sequence");
			sequence.text = '<i class="fa fa-bars"></i>';
			container.addChild(sequence);
			container.obj.draggable = false;	
			
			image = new Image();
			image.onload = onImageLoad;
			image.src = target + "?width=211&height=231";
			
			sequence.enableDrag();
			sequence.drag = self;
			sequence.addListener(MouseEvent.DRAG_START,onDrag);
			sequence.addListener(MouseEvent.DRAG_END,onDragEnd);
			sequence.addListener(MouseEvent.DRAG_MOVE,onDragMove);
		};
	};
	
	var onDragMove = function(e){
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	var onDrag = function(e){
		self.opacity = 0.2;
		e.delta.style.zIndex = 500;
		e.delta.style.border = "1px solid #EEE";
	};
	
	var onDragEnd = function(e){
		self.opacity = 1;
		self.dispatch(new Event(Event.COMPLETE,self));
	};
	
	
	var onDel = function(e){
		var modal = new Modal();
		modal.text = "Are you sure you want to remove this image?";
		modal.addButton("Ok").addListener(MouseEvent.CLICK,onDelConfirm);
		modal.addButton("Cancel");
	};
	
	var onDelConfirm = function(e){
		self.dispatch(new Event(Event.CLEAR,self));
		TweenLite.to(self.obj,0.5,{opacity:0,onComplete:onDeleted});
	};
	
	var onDeleted = function(e){
		if(self.obj.parentNode){
			self.obj.parentNode.removeChild(self.obj);
		};
	};
	
	this.GET_value = function(){
		return _value;
	};
	
	var onImageLoad = function(e){
		var img = new Img();
		thumb.addChild(img);
		img.src = image.src;
		
		var scale = 1;
		
		scale = 54/image.width;
		if(image.height * scale < 54){
			scale = 54/image.height;
		};
		
		img.width = image.width * scale;
		img.height = image.height * scale;
		
		img.x = thumb.width/2 - img.width/2;
		img.y= thumb.height/2 - img.height/2;
		
		img.opacity = 0;
		TweenLite.to(img.obj,0.5,{opacity:1});
		img.addListener(MouseEvent.CLICK,onThumb);
	};
	
	var onThumb = function(e){
		new LightBox(_value);
	};
	
	var onBarGone = function(e){
		self.addChild(container);
		self.removeChild(bar);
	};
	
	this.GET_percent = function(){
		return _percent;
	};
	
	this.SET_percent = function(target){
		_percent = target;
		if(bar){
			bar.width = self.width * target;
		};
	};
	
	this.RESOLVE(ImageGalleryItem);
	
};


function HistoryListing(id,app){ extend(Modal,this);

	var self = this;
	this.addClass("HistoryListing");
	
	var id = id;
	var dropDown;
	var app = app;
	
	this.HistoryListing = function(){
		this.top = true;
		Modal.prototype.Modal.call(this);
		
		this.text = "Loading History...";	
				
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"Application.getHistory",target:id});
	};
	
	var onLoad = function(e){
		
		self.text = 'Restore to previous version:<span><i class="fa fa-history" aria-hidden="true"></i> History: restore to a previously saved version of the page. (Up to 50 stored)</i></span><span><i class="fa fa-magic" aria-hidden="true"></i> Magic Recover: restore to an unsaved version of the page. (Up to 10 stored)</span>';
		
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
			dropDown = new DropDownList();
			dropDown.options = d;
			self.content.addChild(dropDown);
			dropDown.value = "hid:"+e.data.data[0].id;
			
			self.addButton("Restore").addListener(MouseEvent.CLICK,onRestore);
		}else{
			self.text = "No previous versions found";	
		};
		self.addButton("Cancel");
		
	};
	
	var onRestore = function(e){
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onRestoreComplete);
		ac.send({method:"Application.restoreHistory",target:dropDown.value.replace("hid:","")});
		
		admin.addLoading("Restoring...");
		self.shutDown();
		
	};
	
	var onRestoreComplete = function(e){
		admin.removeLoading();	
		Conductor.launch(["editPage",app.join("-"),id]);
	};
	
	this.RESOLVE(HistoryListing);
	
};
	