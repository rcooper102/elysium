
function EditApp(target){ extend(View,this);
	
	var self = this;
	this.addClass("EditApp");
	
	var id = target;
	if(!id){id = "";};
	
	var name;
	var title;
	var slug;
	var blurb;
	var template;
	var del;
	var vars;
	var pageSlugs;
	var listingSlug;
	var appType;
	var appTier;
	var parentApps;
	var defaultSequence;
	
	this.EditApp = function(){
		View.prototype.View.call(self);
		var header = new Header(1);
		header.text = "Edit Application";
		self.add(header);
		
		name = new StandardInput();
		name.text = "Name";
		self.add(name);
		
		title = new StandardInput();
		title.text = "title";
		self.add(title);
		
		appTier = new Switch();
		appTier.addClass("appType");
		self.add(appTier);
		appTier.addListener(Event.CHANGE,onAppTierChange);
		
		listingSlug = new Switch();
		listingSlug.addClass("appType");
		self.add(listingSlug);
		listingSlug.addListener(Event.CHANGE,onAppTierChange);
		
		slug = new SlugEditor(id);
		self.add(slug);	
		
		defaultSequence = new Switch();
		defaultSequence.addClass("appType");
		self.add(defaultSequence);
		defaultSequence.addListener(Event.CHANGE,onDefaultSequenceChange);			
		
		appType = new Switch();
		appType.addClass("appType");
		self.add(appType);
		appType.addListener(Event.CHANGE,onAppTypeChange);
		
	
		
		
		blurb = new StandardInput();
		blurb.text = "Blurb Size";
		self.add(blurb);
		blurb.value = 150;
		
		template = new StandardInput();
		template.text = "Template";
		self.add(template);
		
			pageSlugs = new Switch();
		
		self.add(pageSlugs);
		pageSlugs.addListener(Event.CHANGE,onPageSlugsChange);
		onPageSlugsChange(null);
		
		
		parentApps = new DropDownList();
		parentApps.defaultText = "Select Parent";
		self.add(parentApps);
		
		vars = new VariableEditor(self);
		self.add(vars);			
		
		
		
		onAppTypeChange(null);	
		onAppTierChange(null);	
		onDefaultSequenceChange(null);
		
		var save = new Button();
		save.text = "Save";
		self.add(save);
		save.addListener(MouseEvent.CLICK,onSave);
		
		del = new Button();
		del.text = "Delete";
		del.addListener(MouseEvent.CLICK,onDelete);
		if(id != ""){self.add(del);};
		if(id == ""){template.value = "default";};
		
		
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onParentAppsLoad);
		ac.send({method:"Application.getParentApps"});
		admin.addLoading();
	};
	
	var onParentAppsLoad = function(e){
		var d = {};
		for(var i = 0;i<e.data.data.length;i++){
			if(!id || id != e.data.data[i].id){				
				d[e.data.data[i].id] = e.data.data[i].name;
			};
		};
		parentApps.options = d;		
		if(id != ""){
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onLoad);
			ac.send({method:"Application.getApp",target:id});			
		}else{
			admin.removeLoading();	
		};
	};
	
	var onDefaultSequenceChange = function(e){
		if(!defaultSequence.value){
			defaultSequence.text = "Sequencing: New First";	
		}else{
			defaultSequence.text = "Sequencing: New Last";		
		};
	};
	
	var onAppTypeChange = function(e){
		if(appType.value){
			appType.text = "App Type: Child";
			pageSlugs.style.display = blurb.style.display = template.style.display = vars.style.display = "none";
			parentApps.style.display = "block";
		}else{
			appType.text = "App Type: Parent";
			pageSlugs.style.display = blurb.style.display = template.style.display = vars.style.display = "block";
			parentApps.style.display = "none";
		};
	};
	
	var onAppTierChange = function(e){
		if(appTier.value){
			appTier.text = "App Tier: Sub";
			
			listingSlug.style.display = slug.style.display = "none";
			
		}else{
			appTier.text = "App Tier: Root";
			if(!listingSlug.value){
				listingSlug.text = "Listing Slugs: Enabled";				
				slug.style.display = "block";
			}else{
				listingSlug.text = "Listing Slugs: Disabled";
				slug.style.display = "none";
			};
			listingSlug.style.display = "block";
		};
	};
	
	var onPageSlugsChange = function(e){
		if(pageSlugs.value){
			pageSlugs.text = '<i class="fa fa-check"></i> Page Slug Enabled';
		}else{
			pageSlugs.text = '<i class="fa fa-remove"></i> Page Slug Disabled';
		};
	};
	
	var onDelete = function(e){
		var modal = new Modal();
		modal.text = "Are you sure you want to delete this app and all content stored within it forever?";
		var ok = modal.addButton("Ok");
		ok.addListener(MouseEvent.CLICK,onDeleteConfirm);
		modal.addButton("Cancel");
	};
	
	var onDeleteConfirm = function(e){
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onDeleteComplete);
		ac.send({method:"Application.deleteApp",id:id});
		admin.addLoading();
	};
	
	var onDeleteComplete = function(e){
		admin.removeLoading();
		Conductor.launch(["apps"]);
	};
	
	var onLoad = function(e){
		admin.removeLoading();
		name.value = e.data.data.name;
		title.value = e.data.data.title;
		slug.value = e.data.data.slug;
		appTier.value = e.data.data.sub;
		if(appTier.value){
			appTier.enabled = false;
		}else{
			if(slug.value == "null"){
				listingSlug.value = 1;	
			};
		};
		if(e.data.data.default_sequence == 1){
			defaultSequence.value = false;	
		}else{
			defaultSequence.value = true;
		};
		
		if(e.data.data.parent_app){
			appType.value = true;
			parentApps.value = e.data.data.parent_app;	
		}else{
			appType.value = false;
			vars.value = e.data.data.fields;
			blurb.value = e.data.data.config.blurb_size;
			template.value = e.data.data.templates;			
			pageSlugs.value = e.data.data.page_slugs;
		};
	};
	
	var onSave = function(e){
		var mandatoryFields = [name,title,blurb,template];
		if(appType.value){
			mandatoryFields = [name,title];
		};
		var errors = false;
		for(var i in mandatoryFields){
			if(mandatoryFields[i].value == ""){
				errors = true;
				mandatoryFields[i].error = "Not optional";				
			};
		};
		if(isNaN(blurb.value)){
			blurb.error = "That is a strange looking number";
			errors = true;
		};
		
		if(appType.value && !parentApps.value){
			errors = true;
		};
		
		if(!slug.valid){
			if(!appTier.value && !listingSlug.value){
				errors = true;	
			};
		};
		
		var s = "null";
		if(!appTier.value &&  !listingSlug.value){
			s = slug.value;
		};

		if(!errors){
			var d = {method:"Application.editApp",id:id,name:name.value,title:title.value,slug:s,blurb:blurb.value,templates:template.value,pageSlugs:pageSlugs.value,sub:appTier.value ? 1 : 0,defaultSequence:defaultSequence.value ? 0 : 1}
			
			if(appType.value){
				d.parentApp = parentApps.value;
			}else{
				d.fields = vars.value;
				
				if(vars.duplicates){
					var modal = new Modal();
					modal.text = "Field names must be unique.";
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
			ac.addListener(AjaxEvent.COMPLETE,onSaveComplete);
			ac.send(d);
			admin.addLoading("saving...");
		};
	};
	
	var onSaveComplete = function(e){
		if(e.data.data == false){						
			if(e.data.errors[0] == "duplicate_entry"){
				name.error = "This name is already taken";
			};
			if(e.data.errors[0] == "invalid_templates"){
				template.error = "Invalid template name";
			};			
		}else{
			template.error ="";
			name.error = "";
			if(!id){
				Conductor.launch(["editApp",e.data.data]);
			}
			
		};
		admin.removeLoading();
	};
	
	this.GET_id =  function(){
		return id;
	};
	
	
	this.RESOLVE(EditApp);
	
};


function VariableEditor(parent){ extend(Div,this);
	
	var self = this;
	self.addClass("VariableEditor");
	var container = parent;
	
	var items;
	
	var newItem;
	
	this.VariableEditor = function(){
		var label = new Label();
		label.text = "Variables";
		self.addChild(label);
		
		self.value = {};
	};
	
	this.GET_duplicates = function(){
		var names = {};
		for(var i in items){
			if(names[items[i].name] && items[i].name != ""){
				return true;
			}else{
				names[items[i].name] = true;	
			};
		};
	};
	
	this.SET_value = function(target){
		if(newItem){
			self.removeChild(newItem);
		};
		items = [];
		for(var i in target){
			if(i != ""){
				var temp = addField();
				temp.name = i;
				temp.type = target[i].type;
				if(target[i].settings){
					temp.settings = target[i].settings;	
				};
			};
		};		
		onNewItemChange(null);
	};
	
	this.GET_value = function(e){
		var d = {};
		for(var i in items){
			if(items[i].name != ""){
				if(items[i].settings){
					d[items[i].name] = {type:items[i].type,settings:items[i].settings};
				}else{
					d[items[i].name] = {type:items[i].type};
				};
			};
		};
		return d;
	};
	
	var onNewItemChange = function(e){
		if(newItem){
			newItem.removeListener(Event.CHANGE,onNewItemChange);
		};
		newItem = addField();
		newItem.addListener(Event.CHANGE,onNewItemChange);
	};
	
	var addField = function(){
		var temp = new VariableEditorItem(container);
		items.push(temp);
		temp.addListener(Event.CLEAR,onFieldDelete);
		self.addChild(temp);
		temp.addListener("SEQUENCE",onSequenceChange);
		return temp;
	};
	
	
	var onSequenceChange = function(e){		
		var newList = [];
		var added = false;
		for(var i = 0;i<items.length;i++){
			if(Window.mouseY < (items[i].coordinates.y-container.scrollY)){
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
			self.addChild(newList[i]);
		};
		self.addChild(newItem);
		items = newList;
	};
	
	var onFieldDelete = function(e){
		for(var i = 0;i < items.length;i++){
			if(items[i] == e.target){
				items.splice(i,1);
			};
		};
		
		self.removeChild(e.target);
	};
	
	this.RESOLVE(VariableEditor);
	
};



function VariableEditorItem(container){ extend(Div,this);
	
	var self = this;
	this.addClass("VariableEditorItem");
	
	var name;
	var type;
	var del;
	var container = container;
	
	var types = {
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
	
	var _type;
	var sequence;
	
	var settings;
	var _settings;
	
	this.VariableEditorItem = function(){
		name = new StandardInput();
		self.addChild(name);
		name.addListener(InputEvent.CHANGE,onChange);
		
		sequence = new Button();
		sequence.text = '<i class="fa fa-bars"></i>';
		self.addChild(sequence);
		sequence.obj.draggable = false;		
		
		type = new DropDownList();
		type.defaultText = "Type";
		self.addChild(type);
		
		var t = {};
		for(var i in types){
			t[i] = types[i].name;	
		};
		
		type.options = t;
		type.addListener(Event.CHANGE,onTypeChange);
		
	
		del = new Button();
		del.text = "X";
		self.addChild(del);
		del.addListener(MouseEvent.CLICK,onDel);
		
		settings = new Button();
		settings.text = '<i class="fa fa-cog"></i>';
		self.addChild(settings);
		settings.addListener(MouseEvent.CLICK,onSettings);
		
		self.type = types[0];
		onChange(null);
		
		self.opacity = 0;
		TweenLite.to(self.obj,0.5,{opacity:1});
		
		sequence.enableDrag();
		sequence.drag = self;
		sequence.addListener(MouseEvent.DRAG_START,onDrag);
		sequence.addListener(MouseEvent.DRAG_END,onDragEnd);
		sequence.addListener(MouseEvent.DRAG_MOVE,onDragMove);
	};
	
	var onTypeChange = function(e){
		if(self.type && types[self.type].config){
			_settings = types[self.type].config.def;
		}else{
			_settings = null;	
		};
		onChange({});
	};
	
	var onSettings = function(e){
		var settings;
		if(types[self.type].config.type == "json"){
			settings = new JSONConfigModal(types[self.type].config.text);
			settings.value = _settings;
		};
		if(types[self.type].config.type == "subApp"){
			settings = new SubAppConfigModal(types[self.type].config.text,container.id);
			settings.value = _settings;
		};
		settings.addListener(Event.COMPLETE,onSettingsComplete);
	};
	
	var onSettingsComplete = function(e){
		_settings = e.target.value;
	};
	
	var onDel = function(e){
		self.dispatch(new Event(Event.CLEAR,self));
	};
	
	var onChange = function(e){
		self.dispatch(new Event(Event.CHANGE,self));
		if(name.value == ""){
			type.style.display = "none";
			del.style.display = "none";
			sequence.style.display = "none";
			settings.style.display = "none";
		}else{
			type.style.display = "block";
			del.style.display = "block";
			sequence.style.display = "block";
			if(self.type && types[self.type].config){
				settings.style.display = "block";
			}else{
				settings.style.display = "none";
			};
		};
		if(e != null && self.type && types[self.type].config && types[self.type].config.mandatory && !_settings){
			onSettings(null);
		};
	};
	
	var onDragMove = function(e){
		self.dispatch(new Event("SEQUENCE",self));
	};
	
	var onDrag = function(e){
		self.opacity = 0.2;
		e.delta.style.zIndex = 500;
		e.delta.style.border = "1px solid #EEE";
	};
	
	var onDragEnd = function(e){
		self.opacity = 1;
		self.dispatch(new Event("SEQUENCE_END",self));
	};
	
	this.SET_type = function(target){
		type.value = target;
		onChange(null);
	};
	
	this.GET_type = function(){
		return type.value;
	};
	
	this.SET_settings = function(target){
		_settings = target;
		onChange(null);
	};
	
	this.GET_settings = function(){
		if(self.type && types[self.type].config){
			return _settings;
		}else{
			return null;	
		};
	};
	
	this.SET_name = function(target){
		name.value = target;
		onChange(null);
	};
	
	this.GET_name = function(){
		return name.value;
	};
	
	this.RESOLVE(VariableEditorItem);
	
};