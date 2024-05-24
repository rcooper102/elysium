
class EditApp extends View{
	
	constructor(target){
		super(true);
		this.addClass("EditApp");
	
		this._id = target;
		if(!this._id){this._id = "";};
		
		this._name;
		this.appTitle;
		this.slug;
		this.blurb;
		this.template;
		this.del;
		this.vars;
		this.pageSlugs;
		this.listingSlug;
		this.appType;
		this.appTier;
		this.parentApps;
		this.defaultSequence;

		var header = new Header(1);
		header.text = "Edit Application";
		this.add(header);
		
		this._name = new StandardInput();
		this._name.text = "Name";
		this.add(this._name);
		
		this.appTitle = new StandardInput();
		this.appTitle.text = "title";
		this.add(this.appTitle);
		
		this.appTier = new Switch();
		this.appTier.addClass("appType");
		this.add(this.appTier);
		this.appTier.addListener(Event.CHANGE,this.onAppTierChange,this);
		
		this.listingSlug = new Switch();
		this.listingSlug.addClass("appType");
		this.add(this.listingSlug);
		this.listingSlug.addListener(Event.CHANGE,this.onAppTierChange,this);
		
		this.slug = new SlugEditor(this._id);
		this.add(this.slug);	
		
		this.defaultSequence = new Switch();
		this.defaultSequence.addClass("appType");
		this.add(this.defaultSequence);
		this.defaultSequence.addListener(Event.CHANGE,this.onDefaultSequenceChange,this);			
		
		this.appType = new Switch();
		this.appType.addClass("appType");
		this.add(this.appType);
		this.appType.addListener(Event.CHANGE,this.onAppTypeChange,this);
		
	
		
		
		this.blurb = new StandardInput();
		this.blurb.text = "Blurb Size";
		this.add(this.blurb);
		this.blurb.value = 150;
		
		this.template = new StandardInput();
		this.template.text = "Template";
		this.add(this.template);
		
		this.pageSlugs = new Switch();
		this.add(this.pageSlugs);
		this.pageSlugs.addListener(Event.CHANGE,this.onPageSlugsChange,this);
		this.onPageSlugsChange(null);
		
		
		this.parentApps = new DropDownList();
		this.parentApps.defaultText = "Select Parent";
		this.add(this.parentApps);
		
		this.vars = new VariableEditor(this);
		this.add(this.vars);			
		
		
		
		this.onAppTypeChange(null);	
		this.onAppTierChange(null);	
		this.onDefaultSequenceChange(null);
		
		var save = new Button();
		save.text = "Save";
		this.add(save);
		save.addListener(MouseEvent.CLICK,this.onSave,this);
		
		this.del = new Button();
		this.del.text = "Delete";
		this.del.addListener(MouseEvent.CLICK,this.onDelete,this);
		if(this._id != ""){this.add(this.del);};
		if(this._id == ""){this.template.value = "default";};
		
		
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onParentAppsLoad,this);
		ac.send({method:"Application.getParentApps"});
	};
	
	onParentAppsLoad(e){
		var d = {};
		for(var i = 0;i<e.data.data.length;i++){
			if(!this._id || this._id != e.data.data[i].id){				
				d[e.data.data[i].id] = e.data.data[i].name;
			};
		};
		this.parentApps.options = d;		
		if(this._id != ""){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
			ac.send({method:"Application.getApp",target:this._id});			
		}else{
			this.show();
		};
	};
	
	onDefaultSequenceChange(e){
		if(!this.defaultSequence.value){
			this.defaultSequence.text = "Sequencing: New First";	
		}else{
			this.defaultSequence.text = "Sequencing: New Last";		
		};
	};
	
	onAppTypeChange(e){
		if(this.appType.value){
			this.appType.text = "App Type: Child";
			this.pageSlugs.style.display = this.blurb.style.display = this.template.style.display = this.vars.style.display = "none";
			this.parentApps.style.display = "block";
		}else{
			this.appType.text = "App Type: Parent";
			this.pageSlugs.style.display = this.blurb.style.display = this.template.style.display = this.vars.style.display = "block";
			this.parentApps.style.display = "none";
		};
	};
	
	onAppTierChange(e){
		if(this.appTier.value){
			this.appTier.text = "App Tier: Sub";
			this.listingSlug.style.display = this.slug.style.display = "none";
		}else{
			this.appTier.text = "App Tier: Root";
			if(!this.listingSlug.value){
				this.listingSlug.text = "Listing Slugs: Enabled";				
				this.slug.style.display = "block";
			}else{
				this.listingSlug.text = "Listing Slugs: Disabled";
				this.slug.style.display = "none";
			};
			this.listingSlug.style.display = "block";
		};
	};
	
	onPageSlugsChange(e){
		if(this.pageSlugs.value){
			this.pageSlugs.text = '<i class="fa fa-check"></i> Page Slug Enabled';
		}else{
			this.pageSlugs.text = '<i class="fa fa-times-circle"></i> Page Slug Disabled';
		};
	};
	
	onDelete(e){
		var modal = new Modal();
		modal.text = "Are you sure you want to this.delete this app and all content stored within it forever?";
		var ok = modal.addButton("Ok");
		ok.addListener(MouseEvent.CLICK,this.onDeleteConfirm,this);
		modal.addButton("Cancel");
	};
	
	onDeleteConfirm(e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onDeleteComplete,this);
		ac.send({method:"Application.deleteApp",id:this._id});
		admin.addLoading();
	};
	
	onDeleteComplete(e){
		admin.removeLoading();
		Conductor.launch(["apps"]);
	};
	
	onLoad(e){
		this.show();
		this._name.value = e.data.data.name;
		this.appTitle.value = e.data.data.title;
		this.slug.value = e.data.data.slug;

		this.appTier.value = e.data.data.sub;

		if(this.appTier.value){
			this.appTier.enabled = false;
		}else{
			if(this.slug.value == "null"){
				this.listingSlug.value = 1;	
			};
		};
		if(e.data.data.default_sequence == 1){
			this.defaultSequence.value = false;	
		}else{
			this.defaultSequence.value = true;
		};
		
		if(e.data.data.parent_app){
			this.appType.value = true;
			this.parentApps.value = e.data.data.parent_app;	
		}else{
			this.appType.value = false;
			this.vars.value = e.data.data.fields;
			this.blurb.value = e.data.data.config.blurb_size;
			this.template.value = e.data.data.templates;			
			this.pageSlugs.value = e.data.data.page_slugs;
		};

		this.onAppTypeChange(null);	
		this.onAppTierChange(null);	
		this.onDefaultSequenceChange(null);
	};
	
	onSave(e){
		var mandatoryFields = [this._name,this.appTitle,this.blurb,this.template];
		if(this.appType.value){
			mandatoryFields = [this._name,this.appTitle];
		};
		var errors = false;
		for(var i in mandatoryFields){
			if(mandatoryFields[i].value == ""){
				errors = true;
				mandatoryFields[i].error = "Not optional";				
			};
		};
		if(isNaN(this.blurb.value)){
			this.blurb.error = "That is a strange looking number";
			errors = true;
		};
		
		if(this.appType.value && !this.parentApps.value){
			errors = true;
		};
		
		if(!this.slug.valid){
			if(!this.appTier.value && !this.listingSlug.value){
				errors = true;	
			};
		};
		
		var s = "null";
		if(!this.appTier.value &&  !this.listingSlug.value){
			s = this.slug.value;
		};

		if(!errors){
			var d = {method:"Application.editApp",id:this._id,name:this._name.value,title:this.appTitle.value,slug:s,blurb:this.blurb.value,templates:this.template.value,pageSlugs:this.pageSlugs.value,sub:this.appTier.value ? 1 : 0,defaultSequence:this.defaultSequence.value ? 0 : 1}
			
			if(this.appType.value){
				d.parentApp = this.parentApps.value;
			}else{
				d.fields = this.vars.value;
				
				if(this.vars.duplicates){
					var modal = new Modal();
					modal.text = "Field this._names must be unique.";
					modal.addButton("Ok");
					return;
				};
				
				
				var subs = {};
				for(var i in d.fields){
					if(!d.fields[i].type){
						var modal = new Modal();
						modal.text = "All fields must have a type.";
						modal.addButton("Ok");
						return;
					};
					if(d.fields[i].type == "SubApp"){
						if(subs[d.fields[i].settings]){
							var modal = new Modal();
							modal.text = "An app cannot have duplicates of the same SubApp.";
							modal.addButton("Ok");
							return;
						}else{
							subs[d.fields[i].settings] = true;
						};
					};
				};
			};
			
			
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onSaveComplete,this);
			ac.send(d);
			admin.addLoading("saving...");
		};
	};
	
	onSaveComplete(e){
		if(e.data.data == false){						
			if(e.data.errors[0] == "duplicate_entry"){
				this._name.error = "This this._name is already taken";
			};
			if(e.data.errors[0] == "invalid_this.templates"){
				this.template.error = "Invalid this.template this._name";
			};			
		}else{
			this.template.error ="";
			this._name.error = "";
			if(!this._id){
				Conductor.launch(["editApp",e.data.data]);
			}
			
		};
		admin.removeLoading();
	};
};


class VariableEditor extends Div{
	
	constructor(parent){
		super();
		this.addClass("VariableEditor");
		this.container = parent;
		this.items;
		this.newItem;

		var label = new Label();
		label.text = "Variables";
		this.addChild(label);
		
		this.value = {};
	};
	
	get duplicates(){
		var names = {};
		for(var i in this.items){
			if(names[this.items[i].name] && this.items[i].name != ""){
				return true;
			}else{
				names[this.items[i].name] = true;	
			};
		};
	};
	
	set value(target){
		if(this.newItem){
			this.removeChild(this.newItem);
		};
		this.items = [];
		for(var i in target){
			if(i != ""){
				var temp = this.addField();
				temp.name = i;
				temp.type = target[i].type;
				if(target[i].settings){
					temp.settings = target[i].settings;	
				};
			};
		};		
		this.onNewItemChange(null);
	};
	
	get value(){
		var d = {};
		for(var i in this.items){
			if(this.items[i].name != ""){
				if(this.items[i].settings){
					d[this.items[i].name] = {type:this.items[i].type,settings:this.items[i].settings};
				}else{
					d[this.items[i].name] = {type:this.items[i].type};
				};
			};
		};
		return d;
	};
	
	onNewItemChange(e){
		if(this.newItem){
			this.newItem.removeListener(Event.CHANGE,this.onNewItemChange);
		};
		this.newItem = this.addField();
		this.newItem.addListener(Event.CHANGE,this.onNewItemChange,this);
	};
	
	addField(){
		var temp = new VariableEditorItem(this.container);
		this.items.push(temp);
		temp.addListener(Event.CLEAR,this.onFieldDelete,this);
		this.addChild(temp);
		temp.addListener("SEQUENCE",this.onSequenceChange,this);
		return temp;
	};
	
	
	onSequenceChange(e){		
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
			this.addChild(newList[i]);
		};
		this.addChild(this.newItem);
		this.items = newList;
	};
	
	onFieldDelete(e){
		for(var i = 0;i < this.items.length;i++){
			if(this.items[i] == e.target){
				this.items.splice(i,1);
			};
		};
		
		this.removeChild(e.target);
	};
};



class VariableEditorItem extends Div{
	
	constructor(container){
		super();
		this.addClass("VariableEditorItem");
	
		this._name;
		this._type;
		this.del;
		this.container = container;
		
		this._types = {
			"StaticText":{
				name:"StaticText"
			},
			"RichText":{
				name:"RichText"
			},
			"SimpleText":{
				name:"SimpleText"
			},
			"SingleInput":{
				name:"SingleInput"
			},
			"ImageUploader":{
				name:"ImageUploader",
				config:{
					text:'ImageUploader',
					def:{"types":["image/jpg","image/jpeg"]},
					type:"json"
				}
			},
			"ImageGallery":{
				name:"ImageGallery",
				config:{
					text:'ImageGallery',
					def:{"types":["image/jpg","image/jpeg"]},
					type:"json"
				}
			},
			"DocumentUploader":{
				name:"DocumentUploader",
				config:{
					text:'DocumentUploder',
					def:{"maxSize":1024*1024*10,"types":["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"]},
					type:"json"
				}
			},
			"DropDownList":{
				name:"DropDownList",
				config:{
					text:'DropDownList',
					def:{"option1":"Option 1","option2":"Option 2"},
					type:"json"
				}
			},
			"CalendarPicker":{
				name:"CalendarPicker",
				config:{
					text:'CalendarPicker',
					def:{"format":"l, F d, Y"},
					type:"json"
				}
			},
			"SubApp":{
				name:"SubApp",
				config:{
					text:'Choose SubApp',
					type:"subApp",
					mandatory:true
				}
			}
		};
		
		this._type;
		this.sequence;
		
		this.settingsBtn;
		this._settings;

		this._name = new StandardInput();
		this.addChild(this._name);
		this._name.addListener(InputEvent.CHANGE,this.onChange,this);
		
		this.sequence = new Button();
		this.sequence.text = '<i class="fa fa-bars"></i>';
		this.addChild(this.sequence);
		this.sequence.obj.draggable = false;		
		
		this.typeInput = new DropDownList();
		this.typeInput.defaultText = "Type";
		this.addChild(this.typeInput);
		
		var t = {};
		for(var i in this._types){
			t[i] = this._types[i].name;	
		};
		
		this.typeInput.options = t;
		this.typeInput.addListener(Event.CHANGE,this.onTypeChange,this);
		
	
		this.del = new Button();
		this.del.text = "X";
		this.addChild(this.del);
		this.del.addListener(MouseEvent.CLICK,this.onDel,this);
		
		this.settingsBtn = new Button();
		this.settingsBtn.text = '<i class="fa fa-cog"></i>';
		this.addChild(this.settingsBtn);
		this.settingsBtn.addListener(MouseEvent.CLICK,this.onSettings,this);
		
		this._type = this._types[0];
		this.onChange(null);
		
		this.opacity = 0;
		setTimeout(this.onShow.bind(this));
		
		this.sequence.enableDrag();
		this.sequence.drag = this;
		this.sequence.addListener(MouseEvent.DRAG_START,this.onDrag,this);
		this.sequence.addListener(MouseEvent.DRAG_END,this.onDragEnd,this);
		this.sequence.addListener(MouseEvent.DRAG_MOVE,this.onDragMove,this);
	};

	onShow(){
		this.opacity = 1;
	}
	
	onTypeChange(e){
		if(this.type && this._types[this.type].config){
			this._settings = this._types[this.type].config.def;
		}else{
			this._settings = null;	
		};
		this.onChange({});
	};
	
	onSettings(e){
		this.settings;
		if(this._types[this.type].config.type == "json"){
			this.settingsModal = new JSONConfigModal(this._types[this.type].config.text);
			this.settingsModal.value = this._settings;
		};
		if(this._types[this.type].config.type == "subApp"){
			this.settingsModal = new SubAppConfigModal(this._types[this.type].config.text,this.container.id);
			this.settingsModal.value = this._settings;
		};
		this.settingsModal.addListener(Event.COMPLETE,this.onSettingsComplete,this);
	};
	
	onSettingsComplete(e){
		this._settings = e.target.value;
	};
	
	onDel(e){
		this.dispatch(new Event(Event.CLEAR,this));
	};
	
	onChange(e){
		this.dispatch(new Event(Event.CHANGE,this));
		if(this._name.value == ""){
			this.typeInput.style.display = "none";
			this.del.style.display = "none";
			this.sequence.style.display = "none";
			this.settingsBtn.style.display = "none";
		}else{
			this.typeInput.style.display = "block";
			this.del.style.display = "block";
			this.sequence.style.display = "block";
			if(this.type && this._types[this.type].config){
				this.settingsBtn.style.display = "block";
			}else{
				this.settingsBtn.style.display = "none";
			};
		};
		if(e != null && this._type && this._types[this._type].config && this._types[this._type].config.mandatory && !this._settings){
			this.onSettings(null);
		};
	};
	
	onDragMove(e){
		this.dispatch(new Event("SEQUENCE",this));
	};
	
	onDrag(e){
		this.opacity = 0.2;
		e.delta.style.zIndex = 500;
		e.delta.style.border = "1px solid #EEE";
	};
	
	onDragEnd(e){
		this.opacity = 1;
		this.dispatch(new Event("SEQUENCE_END",this));
	};
	
	set type(target){
		this.typeInput.value = target;
		this.onChange(null);
	};
	
	get type(){
		return this.typeInput ? this.typeInput.value : null;
	};
	
	set settings(target){
		this._settings = target;
		this.onChange(null);
	};
	
	get settings(){
		if(this.type && this._types[this.type].config){
			return this._settings;
		}else{
			return null;	
		};
	};
	
	set name(target){
		this._name.value = target;
		this.onChange(null);
	};
	
	get name(){
		return this._name.value;
	};
	
};