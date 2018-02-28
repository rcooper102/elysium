
function ChangePassword(){ extend(View,this);
	
	var self = this;
	this.addClass("ChangePassword");
	
	var oldPass;
	var newPass;
	var newPassConfirm;
	
	this.ChangePassword = function(){
		View.prototype.View.call(self);
		var header = new Header(1);
		header.text = "Change Password";
		self.add(header);
		
	
		oldPass = new StandardInput(true);
		oldPass.text = "Current Password";
		self.add(oldPass);	
		
		newPass = new StandardInput(true);
		newPass.text = "New Password";
		self.add(newPass);
		
	
		
		newPassConfirm = new StandardInput(true);
		newPassConfirm.text = "Confirm Password";
		self.add(newPassConfirm);
		
		var btn = new Button();
		btn.text = "Save";
		self.add(btn);
		btn.addListener(MouseEvent.CLICK,onSubmit);
		Window.addListener(KeyboardEvent.UP,onKey);
		oldPass.focus(); 
	};
	
	var onSubmit = function(){
		save();
	};
	
	var onKey = function(e){
		if(!self.obj.parentNode){
			Window.removeListener(KeyboardEvent.UP,onKey);
		}else{
			if(e.code == 13){
				save();
			};
		};
	};
	
	var save = function(e){		
		if(newPass.value != newPassConfirm.value){
			newPass.error = "Eek! Your new passwords do not match.";
			newPass.focus();
			newPass.select();
		}else if(newPass.value == ""){
			newPass.error = "You can't have an empty password!";
			newPass.focus();
			newPass.select();
		}else{
			Window.removeListener(KeyboardEvent.UP,onKey);
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,onSave);
			ac.send({method:"User.changePassword",old_password:oldPass.value,password:newPass.value});
			admin.addLoading();
		};
	};
	
	var onSave = function(e){
		admin.removeLoading();
		if(e.data && e.data.data){
			Conductor.launch(["home"]);
			modal = new Modal();
			modal.text = "Your password has been successfully changed";
			modal.addButton("Ok");
		}else{
			Window.addListener(KeyboardEvent.UP,onKey);
			oldPass.error = "Hmm, looks like the current password you entered is wrong.";			
			oldPass.focus();
			oldPass.select();
		};
	};	
	
	this.RESOLVE(ChangePassword);
	
};