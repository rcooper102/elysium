
function ContentListing(target){ extend(View,this);
	
	var self = this;
	this.addClass("ContentListing");
	
	var id = target;
	var items = [];
	var container;
	var publish;
	
	var searchField;
	var bothSwitch;
	var publishedSwitch;
	var unpublishedSwitch;
	var switches = [];
	
	this.ContentListing = function(){
		View.prototype.View.call(self);
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"Application.getListing",target:id});
		admin.addLoading();
	};
	
	var onLoad = function(e){
		admin.removeLoading();
		publish = e.data.data.publish;
		
		var header = new Header(1);
		header.text = e.data.data.app.name;
		self.add(header);
		
		
		var a = new Anchor();
		a.addClass("slug");
		self.add(a);
		if(e.data.data.app.slug != "null"){
			a.href = a.text = "/"+e.data.data.app.slug;
			a.target = "_blank";
		};
		
		var filterContainer = new Div();
		filterContainer.addClass("filters");
		self.add(filterContainer);
		
		searchField = new StandardInput();
		filterContainer.addChild(searchField);
		searchField.addListener(InputEvent.CHANGE,onSearch);
		
		bothSwitch = new Button();
		bothSwitch.text = "All";
		filterContainer.addChild(bothSwitch);
		bothSwitch.addListener(MouseEvent.CLICK,onSetBoth);
		
		publishedSwitch = new Button();
		publishedSwitch.addClass("publishedSwitch");
		publishedSwitch.text = '<i class="fa fa-circle"></i>';
		filterContainer.addChild(publishedSwitch);
		publishedSwitch.addListener(MouseEvent.CLICK,onSetPublished);
		
		unpublishedSwitch = new Button();
		unpublishedSwitch.addClass("unpublishedSwitch");
		unpublishedSwitch.text = '<i class="fa fa-circle"></i>';
		filterContainer.addChild(unpublishedSwitch);
		unpublishedSwitch.addListener(MouseEvent.CLICK,onSetUnpublished);
		
		switches = [bothSwitch,publishedSwitch,unpublishedSwitch];
		setSwitches(bothSwitch);
		
		var add = new Button();
		add.text = '<i class="fa fa-file" aria-hidden="true"></i> Create New';
		self.add(add);
		add.addListener(MouseEvent.CLICK,onAdd);
		
		
		container = new Div();
		self.add(container);
		
		for(var i in e.data.data.listing){
			var temp = new ContentListingItem(e.data.data.listing[i],id,publish,e.data.data.move_destinations);
			container.addChild(temp);
			items.push(temp);
			temp.addListener(Event.CHANGE,onSequenceChange);
			temp.addListener(Event.COMPLETE,onSequenceComplete);
			temp.addListener(Event.CLEAR,onClear);
		};		
	};
	
	var onClear = function(e){
		for(var i = 0;i<items.length;i++){
			if(e.target == items[i]){
				container.removeChild(items[i]);
				items[i].clearListeners();
				items.splice(i,1);	
			};
		};
	};
	
	var onSetUnpublished = function(e){
		setSwitches(unpublishedSwitch);
	};
	
	var onSetPublished = function(e){
		setSwitches(publishedSwitch);
	};
	
	var onSetBoth = function(e){
		setSwitches(bothSwitch);
	};
	
	var setSwitches = function(target){		
		for(var i = 0;i<switches.length;i++){
			switches[i].active = false;			
			if(switches[i] == target){
				switches[i].active = true;	
			};
		};
		applyFilters();
	};
	
	var applyFilters = function(){
		
		for(var i = 0;i<items.length;i++){
			var pubCheck = false;
			if(bothSwitch.active == true){
				pubCheck = true;
			}else if(items[i].published && publishedSwitch.active == true){
				pubCheck = true;
			}else if(!items[i].published && unpublishedSwitch.active == true){
				pubCheck = true;
			};			
			
			if((searchField.value == "" || items[i].data.title.toLowerCase().indexOf(searchField.value.toLowerCase()) > -1) && pubCheck){
				items[i].style.display = "block";	
			}else{
				items[i].style.display = "none";
			};
		};
	};
	
	var onSearch = function(e){
		applyFilters();	
	};
	
	var onAdd = function(e){
		Conductor.launch(["editPage",id]);
	};
	
	var onSequenceComplete = function(e){
		var d = [];
		for(var i = 0;i<items.length;i++){
			d.push(items[i].data.id);
		};
		var ac = new Ajax(API);
		ac.send({method:"Application.setSequence",pages:d,app:id});
	};
	
	var onSequenceChange = function(e){
		var newList = [];
		var added = false;
		for(var i = 0;i<items.length;i++){
			if(Window.mouseY < (items[i].coordinates.y-self.scrollY)){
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
			newList[i].sequence = i;
		};
		items = newList;
	};
	
	this.RESOLVE(ContentListing);
	
};



function ContentListingItem(data,app,canPublish,destinations){ extend(Div,this);
	
	var self = this;
	this.addClass("ContentListingItem");
	
	var _data = data;
	var _seuqence = data.sequence;
	this.app = app;
	var publish = canPublish;
	var published;
	var destinations = destinations;
	
	var _published;
	
	var image;
	var thumb;
	var move;
	
	this.ContentListingItem = function(){
		
		published = new Div();
		published.addClass("status");
		if(self.data.publish_date > 0){			
			self.published = true;
		}else{
			self.published = false;			
		};
			published.text = '<i class="fa fa-circle"></i>';
			self.addChild(published);
		if(publish){
				published.addListener(MouseEvent.CLICK,onPublish);
		};
		thumb = new Div();
		thumb.addClass("thumb");
		self.addChild(thumb);
		thumb.addListener(MouseEvent.CLICK,onHeader);
		
		if(data.thumb != ""){
			image = new Image();
			image.onload = onThumb;
			image.src = data.thumb+"?width=300&height=300";
		}else{
			thumb.text = '<i class="fa fa-file" aria-hidden="true"></i>';	
		};
		
	
		
		
		var header = new Header(2);
		header.text = Strings.limit(data.title,35);
		self.addChild(header);
		header.addListener(MouseEvent.CLICK,onHeader);
		
		
		
		if(publish){
			var sequence = new Anchor();
			sequence.text = '<i class="fa fa-bars"></i>';
			self.addChild(sequence);
			sequence.obj.draggable = false;
			sequence.enableDrag();
			sequence.drag = self;
			sequence.addListener(MouseEvent.DRAG_START,onDrag);
			sequence.addListener(MouseEvent.DRAG_END,onDragEnd);
			sequence.addListener(MouseEvent.DRAG_MOVE,onDragMove);	
		};
		
		if(self.data.slug){
			var a = new Anchor();
			a.obj.title = a.href = "/" + self.data.slug;
			a.text = '<i class="fa fa-link"></i>';
			a.target = "_blank";
			self.addChild(a);	
		};
		
		if(publish || !self.data.publish_date > 0){	
			var edit = new Anchor();
			edit.text = '<i class="fa fa-pencil"></i>';
			edit.href = "#!/editPage/"+self.app+"/"+self.data.id;
			self.addChild(edit);
		};
		
		
		if(publish && destinations.length > 0){
			move = new Anchor();
			move.text = '<i class="fa fa-folder-open-o"></i>';			
			self.addChild(move);	
			move.addListener(MouseEvent.CLICK,onMove);
		};	
		
		if(publish){
			var remove = new Anchor();
			remove.text = '<i class="fa fa-times"></i>';			
			self.addChild(remove);	
			remove.addListener(MouseEvent.CLICK,onRemove);
		};	
	};
	
	var onMove = function(e){
		var list = new DropDownList(true);
		var options = {};
		for(var i = 0;i<destinations.length;i++){
			options[	destinations[i]['id']] = destinations[i]['name'];
		};
		list.options = options;
		
		Body.addChild(list);
		list.style.position = "absolute";
		list.x = move.coordinates.x;
		list.y = move.coordinates.y;
		list.height = move.coordinates.height;
		list.width = 200;
		
		list.addListener(Event.CHANGE,onMoveSelect);
		list.addListener(Event.CLEAR,onMoveCancel);
		
		move.addClass("active");
	};
	
	var onMoveSelect = function(e){
		move.removeClass("active");
		var ac = new Ajax(API);
		ac.send({method:"Application.movePage",id:self.data.id,destination:Number(e.target.value)});
		self.dispatch(new Event(Event.CLEAR,self));
	};
	
	var onMoveCancel = function(e){
		move.removeClass("active");
	};
	
	
	
	var onThumb = function(e){
		var img = new Img();
		thumb.addChild(img);
		img.src = image.src;
		
		var scale = 1;
		
		scale = thumb.width/image.width;	
		if(image.height * scale < thumb.height){
			scale = thumb.height/image.height;
		};
		
		img.width = image.width * scale;
		img.height = image.height * scale;
		
		img.x = thumb.width/2 - img.width/2;
		img.y= thumb.height/2 - img.height/2;
		
		img.opacity = 0;
		TweenLite.to(img.obj,0.5,{opacity:1});
	};
	
	var onHeader = function(e){
		Conductor.launch(["editPage",self.app,self.data.id]);
	};
	
	this.SET_published = function(target){		
		if(_published !=target){			
			_published = target;
			if(_published){
				published.addClass("published");
				published.removeClass("unpublished");
			}else{
				published.addClass("unpublished");
				published.removeClass("published");
			};
		};
	};
	
	this.GET_published = function(){
		return _published;
	};
	
	var onPublish = function(e){
		var modal = new Modal();
		if(self.published){
			modal.text = "Are you sure you wish to unpublish this page?";
		}else{
			modal.text = "Are you sure you wish to publish this page?";
		};
		var btn = modal.addButton("Ok");
		btn.addListener(MouseEvent.CLICK,onPublishConfirm);
		modal.addButton("Cancel");
	};
	
	var onPublishConfirm = function(e){
		var ac = new Ajax(API);
		
		var app = self.app.split("-");
		
		
		var parent = null;
		if(app.length > 1){
			parent = app[app.length-2];	
		};		
		app = app[0];
		
		if(self.published){
			ac.addListener(AjaxEvent.COMPLETE,onUnpublishComplete);
			ac.send({method:"Application.setPublished",page:self.data.id,app:app,target:0,parent:parent});
		}else{
			ac.addListener(AjaxEvent.COMPLETE,onPublishComplete);
			ac.send({method:"Application.setPublished",page:self.data.id,app:app,target:1,parent:parent});
		};
	};
	
	var onUnpublishComplete = function(e){
		self.published = false;
	};
	
	var onPublishComplete = function(e){
		self.published = true;
	};
	
	var onRemove = function(e){
		var modal = new Modal();
		modal.text = "Are you sure you wish to delete this page?";
		
		var btn = modal.addButton("Ok");
		btn.addListener(MouseEvent.CLICK,onRemoveConfirm);
		modal.addButton("Cancel");
	};
	
	var onRemoveConfirm = function(e){
		var ac = new Ajax(API);
		ac.send({method:"Application.deletePage",app:self.app,page:data.id});
		self.dispatch(new Event(Event.CLEAR,self));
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
	
	this.GET_data = function(){
		return _data;
	};
	
	this.GET_sequence = function(){
		return _sequence;
	};
	
	this.SET_sequence = function(target){
		_sequence =  target;
	};
	
	this.RESOLVE(ContentListingItem);
	
};