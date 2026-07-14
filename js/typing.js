const message = `

Риточка...

Я очень тебя люблю.

Спасибо тебе за то, что однажды появилась в моей жизни.

С тобой каждый день становится особенным.

Мне очень хочется сделать тебя счастливой.

Помнишь, где всё это начиналось?

Поэтому я сделал для тебя этот маленький подарок ❤️

`;

let index = 0;

function startTyping(){

    const element=document.getElementById("typing");

    if(!element) return;

    element.innerHTML="";

    index=0;

    function write(){

        if(index<message.length){

            element.innerHTML = escapeHtml(message.slice(0, index+1)) + '<span class="cursor">&nbsp;</span>';

            index++;

            setTimeout(write,35);

        } else {

            element.innerHTML = escapeHtml(message);

            const map = document.getElementById("storyMap");
            if (map) map.classList.add("show");

        }

    }

    function escapeHtml(str){
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    write();

}