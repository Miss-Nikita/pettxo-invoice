async function retryPdfGeneration(

    generateFunction,
  
    retries = 3
  
  ) {
  
    let lastError;
  
    for (
      let attempt = 1;
      attempt <= retries;
      attempt++
    ) {
  
      try {
  
        console.log(
          `PDF Attempt: ${attempt}`
        );
  
        const result =
          await generateFunction();
  
        return result;
  
      } catch (error) {
  
        lastError = error;
  
        console.log(
          `PDF Failed Attempt ${attempt}`
        );
      }
    }
  
    throw lastError;
  }
  
  module.exports =
    retryPdfGeneration;