const registerForm=document.getElementById('registerForm');
const message=document.getElementById('message');
registerForm.addEventListener('submit',async(e)=>{
    e.preventDefault();

    const username=document.getElementById('username').value;
    const password=document.getElementById('password').value;
    const confirmPassword=document.getElementById('confirmPassword').value;

    if(password!==confirmPassword){
        message.textContent="Password do not match";    
        return;
    }
    try{
        const response=await fetch('api/auth/register',{
            method:"POST",
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify({
                username,
                password
            })
        });
        const data=await response.json();
        message.textContent=data.message;
        if(response.ok){
            registerForm.reset();
            setTimeout(()=>{
                window.location.href='/login'
            },1000);
        }
    }catch(error){
        message.textContent="Something went wrong. Please try again";
        console.log(error);  
    }
})