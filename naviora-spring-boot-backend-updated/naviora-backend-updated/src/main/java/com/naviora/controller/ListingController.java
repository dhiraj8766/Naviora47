package com.naviora.controller;
import java.util.*;
import java.math.BigDecimal;
import com.naviora.domain.TravelListing;
import com.naviora.repository.TravelListingRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
@RestController
public class ListingController {
 private final TravelListingRepository listings;
 public ListingController(TravelListingRepository listings) {this.listings=listings;}
 public record ListingView(UUID id,String kind,String name,String location,String description,String imageUrl,String category,BigDecimal price,String bookingUrl) {}
 public record ListingInput(@NotBlank @Pattern(regexp="hotels|restaurants") String kind,@NotBlank @Size(max=120) String name,@NotBlank @Size(max=160) String location,@Size(max=4000) String description,@Size(max=2000) String imageUrl,@Size(max=80) String category,@NotNull @DecimalMin("0") BigDecimal price,@Size(max=2000) String bookingUrl) {}
 private ListingView view(TravelListing x){return new ListingView(x.getId(),x.getKind(),x.getName(),x.getLocation(),x.getDescription(),x.getImageUrl(),x.getCategory(),x.getPrice(),x.getBookingUrl());}
 @GetMapping("/api/hotels") public List<ListingView> hotels(){return list("hotels");}
 @GetMapping("/api/restaurants") public List<ListingView> restaurants(){return list("restaurants");}
 private List<ListingView> list(String kind){return listings.findAllByKindOrderByNameAsc(kind).stream().map(this::view).toList();}
 @GetMapping({"/api/hotels/{id}","/api/restaurants/{id}"}) public ListingView get(@PathVariable UUID id){return view(listings.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Listing not found.")));}
 @PostMapping("/api/admin/listings") public ResponseEntity<ListingView> create(@Valid @RequestBody ListingInput body){return ResponseEntity.status(201).body(save(new TravelListing(),body));}
 @PutMapping("/api/admin/listings/{id}") public ListingView update(@PathVariable UUID id,@Valid @RequestBody ListingInput body){return save(listings.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Listing not found.")),body);}
 @DeleteMapping("/api/admin/listings/{id}") public ResponseEntity<Void> delete(@PathVariable UUID id){if(!listings.existsById(id))throw new ResponseStatusException(HttpStatus.NOT_FOUND);listings.deleteById(id);return ResponseEntity.noContent().build();}
 private ListingView save(TravelListing x,ListingInput b){
  for(String url:Arrays.asList(b.imageUrl(),b.bookingUrl())) if(url!=null&&!url.isBlank()&&!url.startsWith("https://")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Links must use HTTPS.");
  x.setKind(b.kind());x.setName(b.name().trim());x.setLocation(b.location().trim());x.setDescription(b.description());x.setImageUrl(b.imageUrl());x.setCategory(b.category());x.setPrice(b.price());x.setBookingUrl(b.bookingUrl());return view(listings.save(x));
 }
}
