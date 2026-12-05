let button = document.getElementById("getbutton");
let overlay = document.getElementById("overlay");
let closebutton = document.getElementById("closebutton");

let file = document.getElementById("file");


let metadata = document.getElementById("metadata");


let stripbutton = document.getElementById("strip");

let download = document.getElementById("download");


let preview = document.getElementById("preview");

let popup = document.getElementById("popup");
let popup2 = document.getElementById("popup2");

let clear = document.getElementById("clear");



let sizecomp = document.getElementById("sizecomp");

let strippedblob = null;
let downloadName = "";

let originalsize = document.getElementById("originalsize");
let strippedsize = document.getElementById("strippedsize");
let closebutton2 = document.getElementById("closebutton2");


button.addEventListener("click", async function() {



    if (file.files.length == 0) {
        alert("Upload file!");
        return;
    }

    overlay.style.display = "flex";

    popup.style.display = "block";

    let uploadedFile = file.files[0];



    let output = "";

    try {

        let i =0;
        let count = 1;

        while (i<file.files.length){

            uploadedFile = file.files[i];

            let data = await exifr.parse(uploadedFile);

            let image = await createImageBitmap(uploadedFile);

            let height = image.height;
            let width = image.width;

            output += "File " + count + " Metadata: \n" + 
            "File Name: " + uploadedFile.name + "\n" +
            "File Type: " + uploadedFile.type + "\n" +
            "File Size: " + (uploadedFile.size / 1024).toFixed(2) + " KB\n" +
            "Image Width: " + width + " px\n" +
            "Image Height: " + height + " px\n\n" +
            "EXIF METADATA\n";

            if (data) {
                for (let key in data) {
                    if (data[key] !== undefined && data[key] !== null) {
                        output += key + ": " + data[key] + "\n";
                    }
                }
            } else {
                output += "No EXIF metadata found.";
            }

            output+= "\n-------------------------------------------\n"
            
            count++;
            i++;

        }

        metadata.textContent = output;
    }
    catch(error) {
        metadata.textContent = "Error extracting metadata";
        console.log(error);
    }

});

clear.addEventListener("click", function(){

    file.value = "";

});





closebutton.addEventListener("click", function() {

    preview.style.display = "none";
    overlay.style.display = "none";
    popup.style.display = "none";
    popup2.style.display = "none";
    
});


overlay.addEventListener("click", function(event) {
    if (event.target === overlay) {
        overlay.style.display = "none";
        popup.style.display = "none";
        popup2.style.display = "none";
    }
});

stripbutton.addEventListener("click", async function(){

    if (file.files.length == 0) {
        alert("Please upload a file first!");
        return;
    }

    


    
    let zip = new JSZip();


    let count = 1;

    if (file.files.length>1){

        for (let uploadedfile of file.files){

            let image = await  createImageBitmap(uploadedfile);

            let canvas = document.createElement("canvas");

            canvas.width = image.width;
            canvas.height = image.height;

            let ctx = canvas.getContext("2d");

            ctx.drawImage(image, 0,0);


            image.close();

            let blob = await new Promise(resolve => {
                    canvas.toBlob(resolve, uploadedfile.type, 0.95);

            
            zip.file(count+"_stripped" + uploadedfile.name, strippedblob);

            count++;

        });
        }

        strippedblob = await zip.generateAsync({

            type: "blob"

        });

        downloadname = "stripped_files.zip";

        

    }

    else{

        overlay.style.display = "flex";

        popup2.style.display = "block";

        let uploadedfile = file.files[0];

        let image = await  createImageBitmap(uploadedfile);

        let canvas = document.createElement("canvas");

        canvas.width = image.width;
        canvas.height = image.height;

        let ctx = canvas.getContext("2d");

        ctx.drawImage(image, 0,0);


        image.close();

        strippedblob =  await new Promise(resolve => {
                canvas.toBlob(resolve, uploadedfile.type, 0.95);
        });

        downloadname = "stripped_" + file.files[0].name;

        originalsize.textContent = 
        "Uploaded File Size: " + (uploadedfile.size / 1024).toFixed(2) + " KB\n"

        strippedsize.textContent = 
        "Stripped File Size: " + (strippedblob.size/1024).toFixed(2) + "KB\n";
    }


    download.style.display = "flex";
    preview.style.display = "none";



});


closebutton2.addEventListener("click", function() {
    overlay.style.display = "none";
    popup.style.display = "none";   
    popup2.style.display = "none";
});



file.addEventListener("change", function() {
    download.style.display = "none";

    strippedblob = null;
});

download.addEventListener("click", function(){





    let url = URL.createObjectURL(strippedblob);

    let a = document.createElement("a");

    a.href = url;
    a.download = downloadname;


    a.click();


    URL.revokeObjectURL(url);


});