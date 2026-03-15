/*
    // Get the size of an object
    var size = Object.size(myObject);
 */
Object.size = function(obj) {
    var size = 0, key;
    for (key in obj) {
        if (obj.hasOwnProperty(key)) size++;
    }
    return size;
};

/*
    // Get the name of Object
    Object.castName(myObject);
 */
Object.castName = function(obj) {
    return /(\w+)\(/.exec(obj.constructor.toString())[1]
};

function doOpenTabWithUrl(url) {
    window.open(url, '_blank');
}

/*$(document).ready(function() {
    $('.ui.menu').menu();
});*/

Array.removeObjectFromArraybyField = function(array, key, value) {
    for(var i=array.length-1; i>=0; i--) {
        if(array[i][key] === value) {
            array.splice(i,1);
        }
    }
    return array;
}
