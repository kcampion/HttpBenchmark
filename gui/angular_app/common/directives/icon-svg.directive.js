'use strict';
// If the svg contains links like "clip-path: url(#2e95e80e-cbb6-4227-bf49-12f91a7730d1)" because md-icon set cache with id="2e95e80e-cbb6-4227-bf49-12f91a7730d1_cache1"
app.directive('iconSvg', function($http){
  return {
    restrict: 'E',
    replace: true,
    //template: '<div class="md-icon"></div>',
    link: function (scope, element, attrs) {
      attrs.$observe('src', function (val) {
        $http.get(val, { cache: true })
          .then(function (res) {
            var $svg = angular.element(res.data);
            $svg.css('fill', attrs.fill || 'currentColor');
            element.empty().append($svg);
          });
      });
    }
  };
});

app.directive('ngImgSvg', function () {
    return {
        restrict: 'E',
        replace: true,
        scope: { src: '@' },
        template: '<svg></svg>',
        link: function(scope, element, attrs) {

            $.get(attrs.src, function(data){
                var svg_content = data.getElementsByTagName('svg')[0];
                //console.log(svg_content);

                if(attrs.color) {
                    $('path', svg_content).css({fill: '#'+attrs.color});
                }
                if(attrs.class) {
                    console.log(attrs.class);
                    svg_content = $('svg', svg_content).attr('class', attrs.class);
                    console.log(svg_content);
                }


                element.replaceWith(svg_content);
            });
        }
    }
});
