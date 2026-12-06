var size = 0;
var placement = 'point';
function categories_petaa_pesebaran_jateng_0(feature, value, size, resolution, labelText,
                       labelFont, labelFill) {
// Palet selaras artikel & QGIS: hijau peningkatan, abu-abu tetap, merah penurunan.
var border_style = {color: 'rgba(15,23,42,0.75)', lineDash: null, lineCap: 'butt', lineJoin: 'miter', width: 1};
                switch(value.toString()) {case 'peningkatan':
                    return [ new ol.style.Style({
        stroke: new ol.style.Stroke(border_style), fill: new ol.style.Fill({color: 'rgba(22,185,48,1.0)'}),
        text: createTextStyle(feature, resolution, labelText, labelFont,
                              labelFill, placement)
    })];
                    break;
case 'penurunan':
                    return [ new ol.style.Style({
        stroke: new ol.style.Stroke(border_style), fill: new ol.style.Fill({color: 'rgba(225,29,29,1.0)'}),
        text: createTextStyle(feature, resolution, labelText, labelFont,
                              labelFill, placement)
    })];
                    break;
case 'tetap':
                    return [ new ol.style.Style({
        stroke: new ol.style.Stroke(border_style), fill: new ol.style.Fill({color: 'rgba(161,161,170,1.0)'}),
        text: createTextStyle(feature, resolution, labelText, labelFont,
                              labelFill, placement)
    })];
                    break;}};

var style_petaa_pesebaran_jateng_0 = function(feature, resolution){
    var context = {
        feature: feature,
        variables: {}
    };
    var value = feature.get("kategori");
    var labelText = "";
    size = 0;
    var labelFont = "10px \'Plus Jakarta Sans\', sans-serif";
    var labelFill = "rgba(15, 23, 42, 1)";
    var textAlign = "left";
    var offsetX = 8;
    var offsetY = 3;
    var placement = 'point';
    if (feature.get("WADMKK") !== null) {
        labelText = String(feature.get("WADMKK"));
    }
    
var style = categories_petaa_pesebaran_jateng_0(feature, value, size, resolution, labelText,
                          labelFont, labelFill);

    return style;
};
