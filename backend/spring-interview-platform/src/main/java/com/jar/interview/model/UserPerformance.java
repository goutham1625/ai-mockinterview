package com.jar.interview.model;
import jakarta.persistence.*; import lombok.*; import java.time.*;
@Entity @Getter @Setter @NoArgsConstructor public class UserPerformance { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @ManyToOne(optional=false) private User user; private String skill; private Integer score; private LocalDateTime measuredAt=LocalDateTime.now(); }
