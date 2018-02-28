CalendarPicker.months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
CalendarPicker.days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function CalendarPicker() {extend(Div,this);

	var self = this;
	this.addClass("CalendarPicker");
		
	var _value;
	
	var button;
	var dragger;
	var clear;
	
	var snapshot;
	var daySnapshot;
		
	this.CalendarPicker = function(){		
		dragger = new Dragger();
		this.addChild(dragger);
		dragger.text = '<i class="fa fa-arrows" aria-hidden="true"></i>';
		dragger.addListener(Event.CHANGE,onDrag);
		dragger.addListener(MouseEvent.DOWN,onSnapshot);
		
		button = new Div();
		button.addClass("button");
		this.addChild(button);
		
		clear = new Button();
		this.addChild(clear);
		clear.text = "X";
		clear.addListener(MouseEvent.CLICK,onClear);
		
		this.value = null;
		button.addListener(MouseEvent.CLICK,onClick);		
	};
	
	this.GET_value = function(){ if(_value){ return _value.getTime(); }else{ return null; }; };
	this.SET_value = function(target){
		if(target){
			_value = new Date(target);
			_value.setMilliseconds(0);
			_value.setSeconds(0);
			_value.setMinutes(0);
			_value.setHours(0);		
			button.text = '<i class="fa fa-calendar" aria-hidden="true"></i><span>' + CalendarPicker.months[_value.getMonth()] + " " + _value.getDate() + ", " + _value.getFullYear() + "</span>";
		}else{
			button.text = '<i class="fa fa-calendar" aria-hidden="true"></i>';
			_value = null;		
		};
	};
	
	var onSnapshot = function(e){
		if(!_value){
			self.today();
		};
		snapshot = new Date(_value.getTime());
		daySnapshot = _value.getDate();
	};
	
	this.today = function(e){
		self.value = new Date().getTime();	
	};
	
	var onDrag = function(e){
		var d = new Date(snapshot.getTime());		
		d.setMonth(d.getMonth() + Math.round(e.target.y*0.1));		
		
		var maxDays = new Date(d.getFullYear(),d.getMonth()+1,0).getDate();	
		
		var s = daySnapshot + Math.round(e.target.x*0.6);	
		
		if(s > maxDays){
			s = s-(Math.floor((s-1)/maxDays)*maxDays);
		}else if(s < 0){
			s = 1+s + Math.ceil((-1*s)/(maxDays))*(maxDays);				
		};
		
		d.setDate(s);	
		self.value = d.getTime();
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	var onClear = function(e){
		self.value = null;	
	};
	
	var onClick = function(e){
		var picker = new CalendarPickerModal(self);
		picker.value = self.value;
		picker.addListener(Event.CHANGE,onChange);	
	};
	
	var onChange = function(e){
		self.value = e.target.value;	
		self.dispatch(new Event(Event.CHANGE,self));
	};
	
	this.RESOLVE(CalendarPicker);

};

function CalendarPickerModal(parent){ extend(Div,this);

	var self = this;
	this.addClass("CalendarPickerModal");
	
	var parent = parent;
	var bg;
	var container;
	var _value;
	var currentMonth;
	var selectedDate;
	
	var nav;
	var days = [];
	
	var month;
	var year;
	var nextMonth;
	var prevMonth;
	
	var today = new Date();
	
	this.CalendarPickerModal = function(){
		Body.addChild(this);	
		
		bg = new Div();
		bg.addClass("background");
		this.addChild(bg);
		bg.addListener(MouseEvent.CLICK,self.shutDown);
		
		container = new Div();
		container.addClass("container");
		this.addChild(container);
		
		nav = new Div();
		nav.addClass("nav");
		container.addChild(nav);
		
		prevMonth = new Div();
		prevMonth.addClass("next");
		prevMonth.text = '<i class="fa fa-caret-left" aria-hidden="true"></i>';
		nav.addChild(prevMonth);
		prevMonth.addListener(MouseEvent.CLICK,onPrev);
		
		current = new Div();
		current.addClass("current");
		nav.addChild(current);
		
		nextMonth = new Div();
		nextMonth.addClass("next");
		nextMonth.text = '<i class="fa fa-caret-right" aria-hidden="true"></i>';
		nav.addChild(nextMonth);
		nextMonth.addListener(MouseEvent.CLICK,onNext);
		
		month = new Dragger();
		current.addChild(month);
		month.addListener(MouseEvent.DOWN,onSnapshot);
		month.addListener(Event.CHANGE,onMonthDrag);
		
		year = new Dragger();
		current.addChild(year);
		year.addListener(MouseEvent.DOWN,onSnapshot);
		year.addListener(Event.CHANGE,onYearDrag);
		
		for(var i = 0;i<42;i++){
			var day = new CalendarPickerModalDay();
			day.id = i;
			day.date = i;
			container.addChild(day);
			days.push(day);
			day.addListener(Event.ACTIVATE,onDay);
		};
				
		onResize(null);
		Window.addListener(WindowEvent.RESIZE,onResize);
	};
	
	var onResize = function(e){
		bg.width = Window.width;
		bg.height = Window.height;		
		bg.x = 0;
		bg.y = admin.scrollY;	
		container.x = parent.coordinates.x;
		container.y = parent.coordinates.y + parent.coordinates.height - admin.scrollY;	
	};
	
	
	this.GET_value = function(){ return _value.getTime(); };
	this.SET_value = function(target){
		if(!target){
			target = new Date()	
		};
		if(!currentMonth){
			currentMonth = new Date(target);	
		};
		_value = new Date(target);	
		updateDisplay();		
	};
	
	var updateDisplay = function(){
		var first = new Date(currentMonth.getTime());
		first.setDate(1);
		var monthLength = new Date(first.getYear(), first.getMonth()+1, 0).getDate();
		var start = first.getDay();
		for(var i = 0;i<days.length;i++){
			days[i].date = "";	
		};
		container.height = 380;
		for(i = 0;i<monthLength;i++){
			if(days[i+start]){
				days[i+start].date = i + 1;	
			};
			if(i+start > 34){
				container.height = 440;
			};
			if(currentMonth.getMonth() == today.getMonth() && currentMonth.getYear() == today.getYear() && i + 1 == today.getDate()){
				days[i+start].addClass("today");	
			}else{
				days[i+start].removeClass("today");	
			};			
			if(currentMonth.getMonth() == _value.getMonth() && currentMonth.getYear() == _value.getYear() && i + 1 == _value.getDate()){
				days[i+start].addClass("active");	
			}else{
				days[i+start].removeClass("active");	
			};
		};
		month.text = CalendarPicker.months[currentMonth.getMonth()];
		year.text = currentMonth.getFullYear();	
	};
	
	var onPrev = function(e){
		cycleMonth(-1);
	};	
	
	var onNext = function(e){
		cycleMonth(1);
	};
	
	var cycleMonth = function(target){
		var d = new Date(currentMonth.getTime());
		d.setMonth(d.getMonth() + target);
		currentMonth = d;
		updateDisplay();
	};
	
	var onDay = function(e){
		var d = new Date(_value.getTime());
		d.setMonth(currentMonth.getMonth());
		d.setDate(e.target);
		self.value = d.getTime();
		self.dispatch(new Event(Event.CHANGE,self));
		self.shutDown();
	};
	
	var onSnapshot = function(e){
		selectedDate = new Date(currentMonth.getTime());	
	};
	
	var onMonthDrag = function(e){
		var d = new Date(selectedDate.getTime());		
		d.setMonth(d.getMonth() + Math.round(e.target.x*0.3));
		currentMonth = d;
		updateDisplay();
	};
	
	var onYearDrag = function(e){
		var d = new Date(selectedDate.getTime());		
		d.setYear(d.getFullYear() + Math.round(e.target.x*0.3));
		currentMonth = d;
		updateDisplay();
	};
	
	this.shutDown = function(e){
		Body.removeChild(self);	
	};
	
	this.RESOLVE(CalendarPickerModal);
	
};

function CalendarPickerModalDay(){ extend(Div,this);

	var self = this;
	this.addClass("CalendarPickerModalDay");
	
	var _id;
	var _date;
	
	this.CalendarPickerModalDay = function(){
		this.addListener(MouseEvent.CLICK,onClick);
	};
	
	var onClick = function(e){
		if(_date != ""){
			self.dispatch(new Event(Event.ACTIVATE,_date));	
		};
	};
	
	this.GET_id = function(){ return _id; };
	this.SET_id = function(target){ _id = target; };
	
	this.GET_date = function(){ return _date; };
	this.SET_date = function(target){
		_date = target;
		this.text = target;	
	};
	
	this.RESOLVE(CalendarPickerModalDay);
};

function Dragger() { extend(Div,this);

	var self = this;
	this.addClass("Dragger");
	
	var start;
	var blocker;
	
	this.Dragger = function(){
		this.addListener(MouseEvent.DOWN,onDown);	
	};
	
	var onDown = function(e){
		start = new Point(Window.mouseX,Window.mouseY);
		Body.addListener(MouseEvent.UP,onUp);
		Window.addListener(MouseEvent.MOVE,onMove);	
		
		blocker = new Div();
		blocker.addClass("DraggerBlocker");
		Body.addChild(blocker);
		blocker.width = Window.width;
		blocker.height = Window.height;
		blocker.y = admin.scrollY;
	};
	
	var onMove = function(e){
		window.getSelection().removeAllRanges();
		self.dispatch(new Event(Event.CHANGE,new Point(-1*Math.round((start.x - Window.mouseX)/10),-1*Math.round((start.y - Window.mouseY)/10))));
	};
	
	var onUp = function(e){
		Body.removeListener(MouseEvent.UP,onUp);
		Window.removeListener(MouseEvent.MOVE,onMove);	
		if(start.x == Window.mouseX && start.y == Window.mouseY){
			self.dispatch(new Event(Event.ACTIVATE,start));	
		};
		Body.removeChild(blocker);
	};
	
	this.RESOLVE(Dragger);
	
};


function JSONConfigModal(text){ extend(EventDispatcher,this);
	var self = this;
	
	var modal;
	var text = text;
	var input;
	var button;
	
	var _value = null;
	
	this.JSONConfigModal = function(){
		modal = new Modal();	
		modal.text = text;
		
		input = new TextArea();
		modal.content.addChild(input);
		input.addListener(InputEvent.CHANGE,onChange);
		
		button = modal.addButton("Save");
		button.addListener(MouseEvent.CLICK,onComplete);
		
		modal.addButton("Cancel");
			
		
	};
	
	var onComplete = function(e){
		self.dispatch(new Event(Event.COMPLETE,self));	
	};
	
	var onChange = function(e){
		try{
			_value = JSON.parse(input.value);
			button.style.pointerEvents = "auto";
			button.opacity = 1;
		}catch(e){
			button.style.pointerEvents = "none";
			button.opacity = 0.5;
			_value = null;	
		};		
	};
	
	self.GET_value = function(){
		return _value;
	};
	
	self.SET_value = function(target){
		_value = target;
		if(_value){
			input.value = JSON.stringify(_value,null,4);	
		};
	};
	
	this.RESOLVE(JSONConfigModal);
};


function SubAppConfigModal(text,appId){ extend(EventDispatcher,this);
	var self = this;
	
	var modal;
	var text = text;
	var input;
	var button;
	var dropDownList;
	var appId = appId;
	
	var _value = null;	
		
	this.SubAppConfigModal = function(){
		modal = new Modal();	
		modal.text = text;	
		
		dropDownList = new DropDownList(false,Window);
		
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"Application.getSubApps"});
	};
	
	var onLoad = function(e){		
		var vals = {};
		for(var i = 0;i<e.data.data.length; i++){
			if(e.data.data[i].id != appId){
				vals[e.data.data[i].id] = e.data.data[i].name;
			};
		};
		
		dropDownList.options = vals;
		if(_value && _value != ""){
			dropDownList.value = _value;
		}else{
			for(var i in vals){
				dropDownList.value = i;
				break;
			};
		};
		
		modal.content.addChild(dropDownList);
		
		button = modal.addButton("Save");
		button.addListener(MouseEvent.CLICK,onComplete);	
	};
	
	var onComplete = function(e){
			self.dispatch(new Event(Event.COMPLETE,self));
	};
	
	var onChange = function(e){
			
	};
	
	self.GET_value = function(){
		return dropDownList.value;
	};
	
	self.SET_value = function(target){
		_value = target;		
	};
	
	this.RESOLVE(SubAppConfigModal);
};


function DropDownList(listOnly,scrollField){ extend(Div,this);
	
	var self = this;
	self.addClass("DropDownList");
	
	var button;
	var _value;
	var _defaultText;
	var _options;
	
	var list;
	var blocker;
	var listOnly = listOnly;
	
	var scrollField = scrollField;
	if(!scrollField){
		scrollField = admin;	
	};
	
	self.DropDownList = function(){
		if(listOnly){
			button = self;
			self.addClass("DropDownList-noButton");
			setTimeout(onClick,1);
		}else{
			button = new Button();
			self.addChild(button);
			button.addListener(MouseEvent.CLICK,onClick);
		};
	};
	
	self.GET_value = function(){ return _value; };
	self.SET_value = function(target){
		if(_options && _options[target]){
			_value = target;
			if(!listOnly){
				button.text = _options[target]
			};
		}else{
			if(!listOnly){
				button.text = self.defaultText;
			};
			_value = null;	
		};		
	};
	
	self.GET_defaultText = function(){ return _defaultText; };
	self.SET_defaultText = function(target){
		_defaultText = target;
		if(!self.value && !listOnly){
			button.text = target;	
		};
	};
	
	self.GET_options = function(){ return _options; };
	self.SET_options = function(target){
		_options = target;
	};
	
	var onClick = function(e){
		if(list){
			Body.removeChild(list);
			Body.removeChild(blocker);
			list = null;	
			blocker = null;
			Window.removeListener(WindowEvent.RESIZE,onResize);
		}else{
			blocker = new Div();
			blocker.addClass("DropDownListBlocker");
			Body.addChild(blocker);
			blocker.addListener(MouseEvent.CLICK,onBlocker);
			list = new Div();
			list.addClass("DropDownListOptions");
			if(self.options){
				for(var i in self.options){
					var temp = new Button();
					temp.text = self.options[i];
					temp.obj.setAttribute("val",i);
					list.addChild(temp);
					temp.addListener(MouseEvent.CLICK,onSelect);
				};
			};
			setTimeout(onShowList,1);
			Body.addChild(list);	
			onResize(null);
			Window.addListener(WindowEvent.RESIZE,onResize);
		};
	};
	
	var onBlocker = function(e){
		onClick(null);
		self.dispatch(new Event(Event.CLEAR,self));	
	};
	
	var onShowList = function(e){
		list.opacity = 1;	
	};
	
	var onSelect = function(e){
		self.value = e.target.getAttribute("val");
		onClick(null);
		self.dispatch(new Event(Event.CHANGE,self));	
		if(listOnly && self.obj.parentNode){
			self.obj.parentNode.removeChild(self.obj);
			self.clearListeners();
		};
	};
	
	var onResize = function(e){
		blocker.x = blocker.y = 0;	
		blocker.width = Window.width;
		blocker.height = Window.height;
		list.x = button.coordinates.x;
				
		list.y = button.coordinates.y + button.coordinates.height - scrollField.scrollY;
		list.width = button.coordinates.width;
		list.style.height = "auto";		
		if(list.y + list.coordinates.height > Window.height){
			if(button.coordinates.y - scrollField.scrollY > Window.height/2){				
				if(list.coordinates.height > button.coordinates.y - scrollField.scrollY - 25){
					list.height = button.coordinates.y - scrollField.scrollY - 25;
				};
				list.y = button.coordinates.y - list.coordinates.height - scrollField.scrollY +1;
			}else{
				list.height = Window.height - button.coordinates.y - button.coordinates.height+scrollField.scrollY - 25 + 1;
			};
		};		
	};

	self.RESOLVE(DropDownList);
};

function Button(){ extend(Anchor,this);
	
	var self = this;
	self.addClass("Button");
	
	var _active = false;
	var _enabled = true;
	
	this.Button = function(){
		this.addListener(MouseEvent.CLICK,onClick);
	};
	
	var onClick = function(e){
		if(self.active == true || self.enabled == false){
			return false;
		};
	};
	
	this.SET_enabled = function(target){
		_enabled = target;
		if(_active){
			self.addClass("Button-disabled");
		}else{
			self.removeClass("Button-disabled");
		};
	};
	
	this.GET_enabled = function(){
		return _enabled;
	};
		
	this.SET_active = function(target){
		_active = target;
		if(_active){
			self.addClass("Button-active");
		}else{
			self.removeClass("Button-active");
		};
	};
	
	this.GET_active = function(){
		return _active;
	};
	
	this.RESOLVE(Button);
};



function Switch(){ extend(Button,this);
	
	var self = this;
	self.addClass("Switch");
	
	var _value = false;
	var _enabled = true;
	
	this.Switch = function(){
		Button.prototype.Button.call(self);
		self.addListener(MouseEvent.CLICK,onClick);
	};
	
	var onClick = function(e){
		if(self.enabled){
			if(_value){
				self.value = false;
			}else{
				self.value = true;
			};
		};
	};
	
	this.GET_enabled = function(){ return _enabled; };
	this.SET_enabled = function(target){
		_enabled = target;
		if(target){	
			this.opacity = 1;	
		}else{
			this.opacity = 0.3;
		};
	};
	
	this.SET_value = function(target){
		if(target != _value){
			_value = target;
			self.dispatch(new Event(Event.CHANGE,self));
			if(_value){
				self.addClass("Switch-active");
			}else{
				self.removeClass("Switch-active");
			};
		};
	};
	
	this.GET_value = function(){
		return _value;
	};
	
	this.RESOLVE(Switch);	
	
};

function StandardInput(password){ extend(Div,this);
	
	var self = this;
	this.addClass("StandardInput");
	
	
	var label;
	var input;
	var isPassword = password;
	var _enabled = true;
	
	var _error;
	var error;
	var oldError;
	
	var buttons = [];
	
	this.StandardInput = function(){	
		if(isPassword){
			input = new Password();
		}else{
			input = new Input();
		};
		input.addListener(InputEvent.CHANGE,onChange);
		self.addChild(input);
	};
	
	this.addButton = function(target){
		var btn = new Button();
		btn.text = target;
		self.addChild(btn);
		buttons.push(btn);
		input.width = input.width - btn.width;	
		
		return btn;
	};
	
	var onChange = function(e){
		self.dispatch(new InputEvent(InputEvent.CHANGE,e.target));
		if(error && self.error != ""){
			self.error = "";
		};
	};
	
	this.SET_enabled = function(target){
		_enabled = target;
		if(!_enabled){
			input.obj.disabled = "true";
		}else{
			input.obj.disabled = "false";
		};
	};
	
	this.GET_enabled = function(){
		return _enabled;
	};
	
	this.GET_value = function(){
		return input.value;
	};
	
	this.SET_value = function(target){
		input.value = target;
	};
	
	this.GET_text = function(){
		return label.text;
	};
	
	this.SET_text = function(target){
		if(!label){
			label = new Label();
			self.addChild(label);
			self.addChild(input);
		};
		
		label.text = target;
	};
	
	this.SET_error = function(target){
		if(_error != target){
			_error = target;
			if(!error){
				error = new Div();
				error.addClass("error");
				self.addChild(error);
				TweenLite.to(error.obj,0.3,{opacity:0.75});	
			};
			if(target){
				error.text = target;
				if(buttons.length == 0){	
					error.x = input.width + input.coordinates.x - 10;
				}else{
					error.x = buttons[buttons.length-1].width + buttons[buttons.length-1].coordinates.x - 10;
				};
				error.y = input.coordinates.y - input.height/2 - error.height/2 ;	
				
			};
			if(target == "" || target == false || !target){
				if(error){				
					setTimeout(onFadeOutError,1);
				};
			};
		};
	};
	
	var onFadeOutError = function(e){
		if(_error == "" || _error == false || !_error){
			oldError = error;
			error = null;
			TweenLite.to(oldError.obj,0.3,{opacity:0,onComplete:onErrorGone});	
		};
	};
	
	var onErrorGone = function(e){
		if(oldError && oldError.text != ""){
			self.removeChild(oldError);
			oldError.text = "";
			oldError = null;
		};
	};
	
	this.GET_error = function(){
		return _error;
	};
	
	this.select = function(){
		input.obj.select();
	};
	
	this.focus = function(){
		input.obj.focus();
	};
	
	this.blur = function(){
		input.obj.blur();
	};
	
	this.RESOLVE(StandardInput);
	
};


function Modal(){ extend(Div,this);
	
	var self = this;
	self.addClass("Modal");
	
	
	var content;
	var p;
	this.top = false;
	
	this.Modal = function(){
		Body.addChild(self);
		
		self.opacity = 0;
		TweenLite.to(self.obj,0.5,{opacity:1});
		
		content = new Div();
		content.addClass("content");
		self.addChild(content);
		
		p = new Paragraph();
		content.addChild(p);
		
		onResize(null);
		Window.addListener(WindowEvent.RESIZE,onResize);
		Window.addListener(DOMEvent.SCROLL,onResize);
	};
	
	this.GET_content = function(){
		return content;	
	};
	
	this.addButton = function(text){
		var btn = new Button();
		btn.text = text;
		content.addChild(btn);
		btn.addListener(MouseEvent.CLICK,self.shutDown);
		onResize(null);
		return btn;
	};
	
	var onResize = function(e){
		self.width = Window.width;
		self.height = Window.height;
		self.x = 0;
		self.y = Window.scrollY;
		content.x = self.width/2 - content.width/2;
		if(!this.top){
			content.y = self.height/2 - content.obj.offsetHeight/2;
		}else{
			content.y = 40;
		};
	};
	
	this.GET_text = function(){
		return p.text;
	};
	
	this.SET_text = function(target){
		p.text = target;
	};
	
	this.shutDown = function(e){
		TweenLite.to(self.obj,0.5,{opacity:0,onComplete:onShutDown});
	};
	
	var onShutDown = function(e){
		if(self.obj.parentNode){
			self.obj.parentNode.removeChild(self.obj);
		};
	};
	
	this.RESOLVE(Modal);
	
};


function SlugEditor(app,page){ extend(Div,this);
	
	var self = this;
	this.addClass("SlugEditor");
	
	var input;
	var _valid = true;
	
	var appId = app;
	var pageId = page;
	
	var count = 0;
	
	var launch;
	
	this.SlugEditor = function(){
		input = new StandardInput();
		input.text = "Slug";	self.addChild(input);
		
		
		setTimeout(onDisplay,1);
		
		input.addListener(InputEvent.CHANGE,onChange);
		onChange(null);
	};
	
	var onDisplay = function(e){
		launch = input.addButton('<i class="fa fa-link"></i>');
		launch.addListener(MouseEvent.CLICK,onLaunch);
	};
	
	var onLaunch = function(e){
		window.open("/"+self.value,"_blank");
	};
	
	this.SET_enabled = function(target){
		input.enabled = target;
	};
	
	this.GET_enabled = function(){
		return input.enabled;
	};
	
	var onChange = function(e){
		if(!count){
			Window.addListener(WindowEvent.PULSE,onPulse);
		};
		count = 100;
		_valid = false;		
		if(e){
			self.dispatch(new Event(Event.CHANGE,self));
		};
	};
	
	var onPulse = function(e){
		count --;
		if(count == 0){
			Window.removeListener(WindowEvent.PULSE,onPulse);
			validate();
		};
	};
	
	var validate = function(){
		input.error = "checking...";
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onValidate);
		
		var c = {method:"Application.validateSlug",slug:input.value};
		if(appId && !pageId){
			c.app = appId;
		};
		if(pageId){
			c.page = pageId;
		};
		
		ac.send(c);
	};
	
	var onValidate = function(e){
		if(e.data.data){
			_valid = true;
			input.error = "";
		}else{
			if(e.data.errors[0] == "slug_taken"){
				input.error = "You already are using this slug.";
			}else if(e.data.errors[0] == "invalid_slug"){
				input.error = "Sorry, this slug is invalid";
			}else if(e.data.errors[0] == "reserved_slug"){
				input.error = "This slug is reserved by the system.";
			};
		};
	};
	
	this.GET_value = function(){
		return input.value;
	};
	
	this.SET_value = function(target){
		if(input.value != target){
			onChange(null);
			input.value = target;
		};
	};
	
	this.GET_valid = function(){		
		return _valid;
	};
	
	this.RESOLVE(SlugEditor);
	
};




function LightBox(url){ extend(Div,this);
	
	var self = this;
	self.addClass("LightBox");
	
	var src = url;
	var image;
	var img;
	
	this.LightBox = function(){
		Body.addChild(self);
		
		self.opacity = 0;
		TweenLite.to(self.obj,0.5,{opacity:1});		
		
		onResize(null);
		Window.addListener(WindowEvent.RESIZE,onResize);
		Window.addListener(DOMEvent.SCROLL,onResize);
		
		image = new Image();
		image.onload = onLoad;
		image.src = src;
		self.addListener(MouseEvent.CLICK,self.shutDown);
	};
	
	var onLoad = function(e){
		img = new Img();
		img.src = image.src;
		self.addChild(img);
		onResize(null);
	};
	
	var onResize = function(e){
		self.width = Window.width;
		self.height = Window.height;
		self.x = 0;
		self.y = Window.scrollY;
		if(img){
			var scale = 1;
			if(image.width > (Window.width - 100)){
				scale = (Window.width - 100)/image.width; 
			};
			if(image.height*scale > (Window.height - 100)){
				scale = (Window.height - 100)/image.height; 
			};
			img.width = image.width * scale;
			img.height = image.height *scale;			
			
			img.x = self.width/2 - img.width/2;
			img.y = self.height/2 - img.height/2;
		};
	};
	
	this.shutDown = function(e){
		TweenLite.to(self.obj,0.5,{opacity:0,onComplete:onShutDown});
	};
	
	var onShutDown = function(e){
		if(self.obj.parentNode){
			self.obj.parentNode.removeChild(self.obj);
		};
	};
	
	this.RESOLVE(LightBox);
};

