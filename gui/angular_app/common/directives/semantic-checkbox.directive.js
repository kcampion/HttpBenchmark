'use strict';

app.directive('check', check);

function check() {

    var directive = {
        link: link,
        restrict: 'AE',
        scope: true
    };
    return directive;

    function link(scope, element, attrs) {
        element.on("click", function () {
            scope.$apply(attrs["check"]);
        });
    }
}
