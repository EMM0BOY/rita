const finalMessage = `

Я очень тебя люблю.

Я счастлив, что однажды встретил именно тебя.

Спасибо тебе за каждую улыбку.

Спасибо за каждое объятие.

Спасибо за твою заботу.

Я всегда буду прислушиваться к тебе.

Я всегда буду думать о твоем комфорте.

Я хочу становиться лучше ради нас.

Прости меня за мои ошибки.

Спасибо, что остаешься рядом.

Ты лучшее, что случалось в моей жизни.

Я очень дорожу тобой.

И хочу, чтобы эта история продолжалась ещё очень долго...

❤️
`;

let i = 0;

const box = document.getElementById("loveText");

function escapeHtmlFinal(str){
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function writeFinal(){

    if(i < finalMessage.length){

        box.innerHTML = escapeHtmlFinal(finalMessage.slice(0, i+1)) + '<span class="cursor">&nbsp;</span>';

        i++;

        setTimeout(writeFinal,40);

    } else {

        box.innerHTML = escapeHtmlFinal(finalMessage);

        const sigPhoto = document.getElementById("signaturePhoto");

        if(sigPhoto) sigPhoto.classList.add("show");

    }

}

const loveSection=document.getElementById("love");

const obs=new IntersectionObserver(entries=>{

entries.forEach(entry=>{

if(entry.isIntersecting){

writeFinal();

obs.disconnect();

}

});

});

obs.observe(loveSection);