package edu.erp.faculty;

import java.util.Map;
import java.io.IOException;
import org.springframework.http.*;
import org.springframework.dao.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.transaction.TransactionSystemException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
class Errors {
    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<?> invalid(IllegalArgumentException e) { return reply(HttpStatus.BAD_REQUEST,e.getMessage()); }
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> conflict(ResponseStatusException e) { return reply(e.getStatusCode(),e.getReason()); }
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<?> large() { return reply(HttpStatus.PAYLOAD_TOO_LARGE,"Choose a photograph up to 2 MB."); }
    @ExceptionHandler({MissingServletRequestParameterException.class, MissingServletRequestPartException.class,
        MethodArgumentTypeMismatchException.class, MultipartException.class})
    ResponseEntity<?> malformed() { return reply(HttpStatus.BAD_REQUEST,"Missing or invalid registration fields or photograph."); }
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    ResponseEntity<?> media() { return reply(HttpStatus.UNSUPPORTED_MEDIA_TYPE,"Submit the registration as multipart form data."); }
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    ResponseEntity<?> method() { return reply(HttpStatus.METHOD_NOT_ALLOWED,"HTTP method not supported."); }
    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<?> constraint() { return reply(HttpStatus.CONFLICT,"Registration conflicts with an existing record."); }
    @ExceptionHandler({IOException.class,DataAccessResourceFailureException.class,CannotAcquireLockException.class,CannotCreateTransactionException.class,TransactionSystemException.class})
    ResponseEntity<?> unavailable() { return reply(HttpStatus.SERVICE_UNAVAILABLE,"Storage is unavailable. Try again."); }
    private ResponseEntity<?> reply(HttpStatusCode status,String message) {
        return ResponseEntity.status(status).body(Map.of("message",message==null ? "Request could not be completed." : message));
    }
}
