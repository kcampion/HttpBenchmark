'use strict';

app.factory('errorTrigger', function() {
  return function(exception) {
      log('errorTrigger');
      if(exception.message !== undefined) {
          console.error(exception.message);
      }

      if(exception.status !== undefined && exception.status === 401) {
          console.log('must logout');
          //logout();
      }
  }
});
