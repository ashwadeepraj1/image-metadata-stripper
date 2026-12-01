let button = document.getElementById("getbutton");
let overlay = document.getElementById("overlay");
let closebutton = document.getElementById("closebutton");

let file = document.getElementById("file");


let metadata = document.getElementById("metadata");


let stripbutton = document.getElementById("strip");

let download = document.getElementById("download");

let previewbutton = document.getElementById("previewbutton");
let preview = document.getElementById("preview");

let popup = document.getElementById("popup");
let popup2 = document.getElementById("popup2");

let sizecomp = document.getElementById("sizecomp");

let strippedblob = null;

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



    try {

        let data = await exifr.parse(uploadedFile);

        let image = await createImageBitmap(uploadedFile);

        let width = image.width;
        let height = image.height;

        image.close();

        let output = 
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

        metadata.textContent = output;
   
    }
    catch(error) {
        metadata.textContent = "Error extracting metadata";
        console.log(error);
    }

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

    strippedblob = await new Promise(resolve => {
            canvas.toBlob(resolve, uploadedfile.type, 0.95);
    });





    download.style.display = "flex";
    preview.style.display = "none";




    originalsize.textContent = 
    "Uploaded File Size: " + (uploadedfile.size / 1024).toFixed(2) + " KB\n"

    strippedsize.textContent = 
    "Stripped File Size: " + (strippedblob.size/1024).toFixed(2) + "KB\n";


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


previewbutton.addEventListener("click", function(){



    if (file.files.length == 0) {
        alert("Upload an image first!");
        return;
    }

    overlay.style.display = "flex";

    let previewfile = file.files[0];

    let url = URL.createObjectURL(previewfile);

    preview.src = url;

    preview.style.display = "block";



});

download.addEventListener("click", function(){





    let url = URL.createObjectURL(strippedblob);

    let a = document.createElement("a");

    a.href = url;
    a.download = "stripped"+ file.files[0].name;


    a.click();


    URL.revokeObjectURL(url);


});