package com.smartcity.issue.dto;

import com.smartcity.issue.entity.IssueCategory;
import com.smartcity.issue.entity.IssuePriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateIssueRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200)
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10)
    private String description;

    @NotNull(message = "Category is required")
    private IssueCategory category;

    private IssuePriority priority;

    @NotBlank(message = "Location description is required")
    private String location;

    private Double latitude;

    private Double longitude;

    private String imageUrl;
}