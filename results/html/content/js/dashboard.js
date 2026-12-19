/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7837837837837838, 1000, 3000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 1000, 3000, "Signup - name and email"], "isController": false}, {"data": [0.5, 1000, 3000, "Place order"], "isController": false}, {"data": [1.0, 1000, 3000, "Signup - account details-1"], "isController": false}, {"data": [1.0, 1000, 3000, "Verify Login - valid"], "isController": false}, {"data": [1.0, 1000, 3000, "Signup - account details-0"], "isController": false}, {"data": [0.6666666666666666, 1000, 3000, "Home page"], "isController": false}, {"data": [0.5, 1000, 3000, "Login page"], "isController": false}, {"data": [1.0, 1000, 3000, "Add Blue Top"], "isController": false}, {"data": [0.5, 1000, 3000, "Create Account"], "isController": false}, {"data": [0.6666666666666666, 1000, 3000, "Create user for login test"], "isController": false}, {"data": [0.5, 1000, 3000, "Signup - account details"], "isController": false}, {"data": [1.0, 1000, 3000, "Add to cart"], "isController": false}, {"data": [1.0, 1000, 3000, "Verify Login - invalid"], "isController": false}, {"data": [1.0, 1000, 3000, "View Cart"], "isController": false}, {"data": [0.16666666666666666, 1000, 3000, "Add two products to cart"], "isController": true}, {"data": [0.5, 1000, 3000, "Place order-0"], "isController": false}, {"data": [1.0, 1000, 3000, "Place order-1"], "isController": false}, {"data": [1.0, 1000, 3000, "Add Men Tshirt"], "isController": false}, {"data": [1.0, 1000, 3000, "Checkout page"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 34, 0, 0.0, 757.0882352941178, 329, 1968, 458.5, 1673.5, 1918.5, 1968.0, 5.449591280653951, 43.945469025484854, 2.112467943580702], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Signup - name and email", 1, 0, 0.0, 696.0, 696, 696, 696.0, 696.0, 696.0, 696.0, 1.4367816091954022, 28.184211117097703, 0.7801275143678161], "isController": false}, {"data": ["Place order", 1, 0, 0.0, 1871.0, 1871, 1871, 1871.0, 1871.0, 1871.0, 1871.0, 0.5344735435595938, 4.094672801977552, 0.4989811598075895], "isController": false}, {"data": ["Signup - account details-1", 1, 0, 0.0, 332.0, 332, 332, 332.0, 332.0, 332.0, 332.0, 3.0120481927710845, 20.104833396084338, 1.029508659638554], "isController": false}, {"data": ["Verify Login - valid", 3, 0, 0.0, 401.3333333333333, 347, 502, 355.0, 502.0, 502.0, 502.0, 2.835538752362949, 2.549400401701323, 0.7698044659735349], "isController": false}, {"data": ["Signup - account details-0", 1, 0, 0.0, 709.0, 709, 709, 709.0, 709.0, 709.0, 709.0, 1.4104372355430184, 1.4035503349788434, 1.117055271509168], "isController": false}, {"data": ["Home page", 3, 0, 0.0, 1465.0, 525, 1968, 1902.0, 1968.0, 1968.0, 1968.0, 1.1090573012939, 57.81899838262477, 0.13538297134935304], "isController": false}, {"data": ["Login page", 1, 0, 0.0, 1476.0, 1476, 1476, 1476.0, 1476.0, 1476.0, 1476.0, 0.6775067750677507, 5.117690337059621, 0.14026507452574527], "isController": false}, {"data": ["Add Blue Top", 3, 0, 0.0, 391.0, 364, 414, 395.0, 414.0, 414.0, 414.0, 2.3603461841070024, 2.267376819433517, 0.5900865460267506], "isController": false}, {"data": ["Create Account", 3, 0, 0.0, 1164.3333333333333, 1030, 1234, 1229.0, 1234.0, 1234.0, 1234.0, 1.3544018058690745, 1.0779662810383748, 0.7446564616252822], "isController": false}, {"data": ["Create user for login test", 3, 0, 0.0, 1085.6666666666667, 915, 1179, 1163.0, 1179.0, 1179.0, 1179.0, 1.6429353778751368, 1.454682365826944, 0.8696005613362541], "isController": false}, {"data": ["Signup - account details", 1, 0, 0.0, 1043.0, 1043, 1043, 1043.0, 1043.0, 1043.0, 1043.0, 0.9587727708533077, 7.353712248322148, 1.0870460810162992], "isController": false}, {"data": ["Add to cart", 1, 0, 0.0, 332.0, 332, 332, 332.0, 332.0, 332.0, 332.0, 3.0120481927710845, 2.467879329819277, 1.023625753012048], "isController": false}, {"data": ["Verify Login - invalid", 3, 0, 0.0, 388.0, 338, 465, 361.0, 465.0, 465.0, 465.0, 2.506265664160401, 2.250091374269006, 0.6730693922305764], "isController": false}, {"data": ["View Cart", 3, 0, 0.0, 380.3333333333333, 329, 414, 398.0, 414.0, 414.0, 414.0, 1.973684210526316, 21.592310855263158, 0.5049856085526315], "isController": false}, {"data": ["Add two products to cart", 3, 0, 0.0, 2628.0, 1666, 3182, 3036.0, 3182.0, 3182.0, 3182.0, 0.7171886206072197, 46.61445882142004, 0.660457880109969], "isController": true}, {"data": ["Place order-0", 1, 0, 0.0, 1461.0, 1461, 1461, 1461.0, 1461.0, 1461.0, 1461.0, 0.6844626967830253, 0.5902153918548939, 0.40439446440793975], "isController": false}, {"data": ["Place order-1", 1, 0, 0.0, 410.0, 410, 410, 410.0, 410.0, 410.0, 410.0, 2.4390243902439024, 16.58250762195122, 0.8360327743902439], "isController": false}, {"data": ["Add Men Tshirt", 3, 0, 0.0, 391.6666666666667, 332, 452, 391.0, 452.0, 452.0, 452.0, 2.1141649048625792, 2.0336449524312896, 0.6193842494714588], "isController": false}, {"data": ["Checkout page", 1, 0, 0.0, 409.0, 409, 409, 409.0, 409.0, 409.0, 409.0, 2.444987775061125, 24.698196821515893, 0.8189753973105135], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 34, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
