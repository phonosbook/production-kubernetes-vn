---
title: "CHAPTER 13 Autoscaling"
---

# CHAPTER 13 Autoscaling

Khả năng tự động mở rộng quy mô công suất khối lượng công việc là một trong những lợi ích hấp dẫn của hệ thống gốc trên nền tảng đám mây. Nếu bạn có các ứng dụng gặp phải những thay đổi đáng kể về nhu cầu công suất, thì việc tự động thay đổi quy mô có thể giảm chi phí và giảm công sức kỹ thuật trong việc quản lý các ứng dụng đó. Tự động hóa quy mô là quá trình chúng tôi tăng và giảm công suất khối lượng công việc mà không cần sự can thiệp của con người. Điều này bắt đầu bằng việc tận dụng các số liệu để cung cấp chỉ báo khi nào nên mở rộng quy mô dung lượng ứng dụng. Nó bao gồm các cài đặt điều chỉnh đáp ứng các số liệu đó. Và nó đạt đến đỉnh điểm khi các hệ thống thực sự mở rộng và thu hẹp các tài nguyên có sẵn cho ứng dụng để đáp ứng công việc mà nó phải thực hiện.

Mặc dù tính năng tự động chia tỷ lệ có thể mang lại những lợi ích tuyệt vời nhưng điều quan trọng là phải nhận ra khi nào bạn  *không* sử dụng tính năng tự động chia tỷ lệ.  Tự động điều chỉnh quy mô đưa sự phức tạp vào việc quản lý ứng dụng của bạn. Bên cạnh thiết lập ban đầu, rất có thể bạn sẽ cần phải xem lại và điều chỉnh cấu hình của cơ chế tự động điều chỉnh tỷ lệ của mình. Do đó, nếu nhu cầu về dung lượng của ứng dụng không thay đổi rõ rệt thì việc cung cấp lưu lượng truy cập cao nhất mà ứng dụng có thể xử lý là hoàn toàn có thể chấp nhận được. Nếu tải ứng dụng của bạn thay đổi vào những thời điểm có thể dự đoán được thì nỗ lực điều chỉnh công suất thủ công vào những thời điểm đó có thể không đáng kể đến mức việc đầu tư vào tính năng tự động điều chỉnh quy mô có thể không hợp lý. Giống như hầu hết tất cả các công nghệ, chỉ tận dụng chúng khi lợi ích lâu dài vượt xa việc thiết lập và bảo trì hệ thống.

Chúng tôi sẽ chia chủ đề tự động chia tỷ lệ thành hai loại chính:

*Tự động điều chỉnh khối lượng công việc* Quản lý tự động năng lực cho khối lượng công việc cá nhân

*Tự động chia tỷ lệ cụm* Việc quản lý tự động năng lực của nền tảng cơ bản lưu trữ khối lượng công việc

Khi chúng ta xem xét các phương pháp tiếp cận này, hãy ghi nhớ những động lực chính phổ biến cho việc tự động điều chỉnh quy mô:

*Quản lý chi phí* Điều này phù hợp nhất khi bạn thuê máy chủ của mình từ nhà cung cấp đám mây công cộng hoặc bị tính phí nội bộ cho việc sử dụng cơ sở hạ tầng ảo hóa. Tính năng tự động chia tỷ lệ theo cụm cho phép bạn điều chỉnh linh hoạt số lượng máy bạn trả tiền. Để đạt được độ co giãn này trong cơ sở hạ tầng của bạn, bạn sẽ cần tận dụng khả năng tự động thay đổi quy mô khối lượng công việc để quản lý dung lượng của các ứng dụng có liên quan trong cụm.

*Quản lý năng lực* Nếu bạn có một tập hợp cơ sở hạ tầng tĩnh để tận dụng, thì tính năng tự động thay đổi quy mô sẽ mang lại cho bạn cơ hội quản lý linh hoạt việc phân bổ công suất cố định đó. Ví dụ: một ứng dụng cung cấp dịch vụ cho người dùng cuối của doanh nghiệp bạn thường sẽ có những ngày và giờ bận rộn nhất.  Tính năng tự động điều chỉnh khối lượng công việc cho phép ứng dụng tự động mở rộng công suất và sử dụng lượng lớn cụm khi cần. Nó cũng cho phép nó co lại và nhường chỗ cho các khối lượng công việc khác. Có lẽ bạn có khối lượng công việc hàng loạt có thể tận dụng các tài nguyên điện toán không được sử dụng trong giờ làm việc. Tự động thay đổi quy mô cụm có thể loại bỏ đáng kể công sức của con người trong việc quản lý năng lực cơ sở hạ tầng điện toán vì số lượng máy mà cụm của bạn sử dụng được điều chỉnh mà không cần sự can thiệp của con người. Tự động điều chỉnh tỷ lệ rất hấp dẫn đối với các ứng dụng dao động về tải và lưu lượng truy cập. Nếu không tự động điều chỉnh tỷ lệ, bạn có hai tùy chọn:

- Thường xuyên cung cấp quá mức dung lượng ứng dụng của bạn, làm phát sinh thêm chi phí cho doanh nghiệp của bạn.
- Cảnh báo các kỹ sư của bạn về các hoạt động mở rộng quy mô thủ công, làm phát sinh thêm công sức trong hoạt động của bạn.

Trong chương này, trước tiên chúng ta sẽ khám phá cách tiếp cận quy mô tự động và cách thiết kế phần mềm để tận dụng các hệ thống này. Sau đó, chúng ta sẽ đi sâu vào chi tiết về các hệ thống cụ thể mà chúng ta có thể sử dụng để tự động điều chỉnh quy mô ứng dụng của mình trên các nền tảng dựa trên Kubernetes.  Điều này sẽ bao gồm tự động điều chỉnh theo chiều ngang và chiều dọc, bao gồm cả các số liệu mà chúng tôi nên sử dụng để kích hoạt các sự kiện mở rộng quy mô.  Chúng ta cũng sẽ xem xét việc mở rộng khối lượng công việc theo tỷ lệ của chính cụm đó, cũng như một ví dụ về tự động điều chỉnh quy mô tùy chỉnh mà bạn có thể xem xét. Cuối cùng, trong “Tự động thay đổi quy mô cụm” trên trang 389, chúng tôi sẽ giải quyết việc mở rộng quy mô của chính nền tảng để nền tảng có thể đáp ứng những thay đổi đáng kể về nhu cầu từ khối lượng công việc mà nền tảng lưu trữ.

### Các kiểu chia tỷ lệ

Trong công nghệ phần mềm, việc chia tỷ lệ thường chia thành hai loại:

*Chia tỷ lệ theo chiều ngang* Điều này liên quan đến việc thay đổi số lượng bản sao giống hệt nhau của khối lượng công việc.  Đây là số lượng Pod cho một ứng dụng cụ thể hoặc số lượng nút trong một cụm lưu trữ các ứng dụng. Các tham chiếu trong tương lai về chia tỷ lệ theo chiều ngang sẽ sử dụng thuật ngữ “ngoài” hoặc “trong” khi đề cập đến việc tăng hoặc giảm số lượng Nhóm hoặc nút.

*Tỷ lệ theo chiều dọc* Điều này liên quan đến việc thay đổi dung lượng tài nguyên của một phiên bản. Đối với một ứng dụng, điều này đang thay đổi các yêu cầu tài nguyên và/hoặc giới hạn cho các vùng chứa của ứng dụng. Đối với các nút của cụm, điều này thường liên quan đến việc thay đổi lượng tài nguyên CPU và bộ nhớ có sẵn.  Các tham chiếu trong tương lai về tỷ lệ dọc sẽ sử dụng thuật ngữ “lên” hoặc “xuống” để chỉ những thay đổi này. Trong các hệ thống có nhu cầu mở rộng quy mô linh hoạt, tức là có những thay đổi đáng kể và thường xuyên về tải, hãy ưu tiên chia tỷ lệ theo chiều ngang nếu có thể. Chia tỷ lệ theo chiều dọc bị giới hạn bởi máy lớn nhất bạn có sẵn để sử dụng. Hơn nữa, việc tăng công suất bằng cách chia tỷ lệ theo chiều dọc sẽ liên quan đến việc khởi động lại ứng dụng. Ngay cả trong môi trường ảo hóa có thể mở rộng quy mô động của máy, Pod sẽ cần phải được khởi động lại vì các yêu cầu và giới hạn tài nguyên không thể được cập nhật động vào thời điểm này.  So sánh điều này với chia tỷ lệ theo chiều ngang, trong đó các phiên bản hiện tại không cần khởi động lại và dung lượng được tăng động bằng cách thêm bản sao. **Kiến trúc ứng dụng** Chủ đề tự động điều chỉnh quy mô đặc biệt quan trọng đối với các hệ thống hướng dịch vụ. Một trong những lợi ích của việc phân tách ứng dụng thành các thành phần riêng biệt là khả năng mở rộng quy mô các phần khác nhau của ứng dụng một cách độc lập. Chúng tôi đã làm điều này rất tốt với kiến trúc n tầng trước khi đám mây gốc xuất hiện. Việc tách các ứng dụng web khỏi cơ sở dữ liệu quan hệ của chúng và mở rộng quy mô ứng dụng web một cách độc lập đã trở nên phổ biến.  Với kiến trúc microservice, chúng ta có thể mở rộng điều này hơn nữa. Ví dụ: một trang web doanh nghiệp có thể có một dịch vụ hỗ trợ cửa hàng trực tuyến của nó, dịch vụ này khác với dịch vụ phục vụ các bài đăng trên blog. Khi có sự kiện tiếp thị, cửa hàng trực tuyến có thể được mở rộng quy mô trong khi dịch vụ blog không bị ảnh hưởng và có thể không thay đổi.

Với cơ hội này để mở rộng quy mô các dịch vụ khác nhau một cách độc lập, bạn có thể sử dụng hiệu quả hơn cơ sở hạ tầng được sử dụng bởi khối lượng công việc của mình. Tuy nhiên, bạn đưa ra chi phí quản lý để mở rộng quy mô nhiều khối lượng công việc riêng biệt. Việc tự động hóa quá trình mở rộng quy mô này trở nên rất quan trọng. Tại một thời điểm nhất định, nó trở nên cần thiết. Tính năng tự động điều chỉnh quy mô rất phù hợp với khối lượng công việc nhỏ hơn, linh hoạt hơn có kích thước hình ảnh nhỏ và thời gian khởi động nhanh.  Nếu thời gian cần thiết để kéo hình ảnh vùng chứa vào một nút nhất định là ngắn và nếu thời gian để ứng dụng khởi động sau khi vùng chứa được tạo cũng ngắn thì khối lượng công việc có thể phản hồi nhanh chóng với các sự kiện mở rộng quy mô.

**Application Architecture** **|** **379**

Công suất có thể được điều chỉnh dễ dàng hơn nhiều.  Các ứng dụng có kích thước hình ảnh trên một gigabyte và các tập lệnh khởi động chạy trong vài phút sẽ ít phù hợp hơn để đáp ứng các thay đổi về tải. Khối lượng công việc như thế này không phải là ứng cử viên phù hợp cho quy mô tự động, vì vậy hãy ghi nhớ điều này khi thiết kế và xây dựng ứng dụng của bạn. Điều quan trọng là phải nhận ra rằng việc tự động thay đổi quy mô sẽ liên quan đến việc dừng các phiên bản của ứng dụng.  Tất nhiên, điều này không áp dụng khi khối lượng công việc tăng lên.  Tuy nhiên, cái nào tăng quy mô thì phải thu nhỏ lại. Điều đó sẽ liên quan đến việc dừng các phiên bản đang chạy. Và với khối lượng công việc được chia theo chiều dọc, cần phải khởi động lại để cập nhật phân bổ tài nguyên.  Trong cả hai trường hợp, khả năng tắt ứng dụng của bạn một cách duyên dáng sẽ rất quan trọng. Chương 14 trình bày chi tiết về chủ đề này. Bây giờ chúng ta đã giải quyết được các vấn đề thiết kế cần lưu ý, hãy đi sâu vào chi tiết về tự động thay đổi quy mô khối lượng công việc trong cụm Kubernetes.

## Workload Autoscaling

Phần này sẽ tập trung vào việc tự động điều chỉnh quy mô khối lượng công việc của ứng dụng. Điều này liên quan đến việc giám sát một số số liệu và điều chỉnh công suất khối lượng công việc mà không cần sự can thiệp của con người. Mặc dù điều này nghe có vẻ giống như một thao tác đặt sẵn và quên nó đi, nhưng đừng xử lý theo cách đó, đặc biệt là trong giai đoạn đầu.  Ngay cả sau khi tải thử cấu hình tự động điều chỉnh tỷ lệ, bạn vẫn cần đảm bảo hoạt động bạn nhận được trong quá trình sản xuất đúng như dự định.  Kiểm tra tải không phải lúc nào cũng mô phỏng chính xác các điều kiện sản xuất. Vì vậy, khi bắt đầu sản xuất, bạn sẽ muốn kiểm tra ứng dụng để xác minh rằng ứng dụng đang mở rộng ở ngưỡng phù hợp cũng như các mục tiêu về hiệu quả và trải nghiệm người dùng cuối của bạn có được đáp ứng hay không.  Hãy cân nhắc kỹ lưỡng việc cài đặt cảnh báo để bạn nhận được thông báo về các sự kiện mở rộng quy mô quan trọng nhằm xem xét và điều chỉnh hành vi của nó nếu cần.

Hầu hết phần này sẽ đề cập đến Bộ chia tỷ lệ tự động nhóm ngang và Bộ chia tỷ lệ tự động nhóm dọc.  Đây là những công cụ phổ biến nhất được sử dụng để tự động điều chỉnh khối lượng công việc trên Kubernetes.  Chúng tôi cũng sẽ tìm hiểu các số liệu mà khối lượng công việc của bạn sử dụng để kích hoạt các sự kiện mở rộng quy mô và khi nào bạn nên xem xét các số liệu ứng dụng tùy chỉnh cho mục đích này. Chúng ta cũng sẽ xem xét Bộ chia tỷ lệ tự động theo cụm và các trường hợp sử dụng phù hợp. Cuối cùng, chúng ta sẽ đề cập đến các phương pháp tùy chỉnh ngoài những công cụ cụ thể mà bạn có thể cân nhắc.

### Bộ chia tỷ lệ tự động nhóm ngang

Horizontal Pod Autoscaler (HPA) là công cụ phổ biến nhất được sử dụng để tự động điều chỉnh khối lượng công việc trong các nền tảng dựa trên Kubernetes. Nó được Kubernetes hỗ trợ nguyên bản với tài nguyên HorizontalPodAutoscaler và bộ điều khiển được tích hợp trong kube-controller-manager.  Nếu bạn đang sử dụng mức tiêu thụ CPU hoặc bộ nhớ làm thước đo cho việc tự động điều chỉnh quy mô khối lượng công việc của mình thì rào cản gia nhập đối với việc sử dụng HPA là thấp.

Trong trường hợp này, bạn có thể sử dụng Máy chủ số liệu Kubernetes để cung cấp PodMetrics cho HPA.  Máy chủ số liệu thu thập số liệu sử dụng CPU và bộ nhớ cho các bộ chứa từ kubelet trong cụm và cung cấp chúng thông qua API số liệu tài nguyên trong tài nguyên PodMetrics.  Máy chủ số liệu tận dụng lớp tổng hợp API Kubernetes. Các yêu cầu về tài nguyên trong nhóm API và phiên bản `metrics.k8s.io/v1beta1` sẽ được ủy quyền tới Máy chủ số liệu.

Hình 13-1 minh họa cách các thành phần thực hiện chức năng này.  Máy chủ số liệu thu thập số liệu sử dụng tài nguyên cho các vùng chứa trên nền tảng. Nó lấy dữ liệu này từ các kubelets chạy trên mỗi nút trong cụm và cung cấp dữ liệu đó cho các máy khách cần truy cập vào nó. Theo mặc định, bộ điều khiển HPA truy vấn máy chủ API Kubernetes để truy xuất dữ liệu sử dụng tài nguyên đó cứ sau 15 giây. API Kubernetes ủy quyền các yêu cầu đến Máy chủ số liệu, phục vụ dữ liệu được yêu cầu. Bộ điều khiển HPA duy trì việc theo dõi loại tài nguyên HorizontalPodAutoscaler và sử dụng cấu hình được xác định ở đó để xác định xem số lượng bản sao cho một ứng dụng có phù hợp hay không.  Ví dụ 13-1 minh họa cách xác định này được thực hiện. Ứng dụng được xác định phổ biến nhất bằng tài nguyên Triển khai và khi bộ điều khiển HPA xác định rằng số lượng bản sao cần được điều chỉnh, nó sẽ cập nhật Triển khai có liên quan thông qua máy chủ API. Sau đó, bộ điều khiển Triển khai phản hồi bằng cách cập nhật ReplicaSet, dẫn đến thay đổi số lượng Pod.

![Hình](/img/p403-100.jpg)

*Hình 13-1. Tự động chia tỷ lệ Pod theo chiều ngang.*

Trạng thái mong muốn cho HPA được khai báo trong tài nguyên HorizontalPodAutoscaler, như được minh họa trong ví dụ sau. `targetCPUUtilizationPercentage` được sử dụng để xác định số lượng bản sao cho khối lượng công việc mục tiêu.

**Workload Autoscaling** **|** **381**

*Ví dụ 13-1. Một ví dụ về bảng kê khai Triển khai và HorizontalPodAutoscaler*

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sample
spec:
  selector:
    matchLabels:
      app: sample
  template:
    metadata:
      labels:
        app: sample
    spec:
      containers:
      - name: sample
        image: sample-image:1.0
        resources:
          requests:
            cpu: "100m"
---
apiVersion: autoscaling/v1
kind: HorizontalPodAutoscaler
metadata:
  name: sample
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: sample
  minReplicas: 1
  maxReplicas: 3
  targetCPUUtilizationPercentage: 75
```

Giá trị `resources.requests` phải được đặt cho số liệu đang được sử dụng.

Các bản sao sẽ không bao giờ có quy mô dưới giá trị này.

Các bản sao sẽ không bao giờ vượt quá giá trị này.

Việc sử dụng CPU mong muốn.  Nếu mức sử dụng thực tế vượt xa giá trị này một cách đáng kể thì số lượng bản sao sẽ tăng lên; nếu thấp hơn đáng kể, giảm.

Nếu bạn có trường hợp sử dụng cần sử dụng nhiều số liệu, ví dụ: bộ nhớ CPU *và* để kích hoạt các sự kiện mở rộng quy mô, thì bạn có thể sử dụng API `autoscaling/` `v2beta2`.  Trong trường hợp này, bộ điều khiển HPA sẽ tính toán số lượng bản sao thích hợp dựa trên từng số liệu riêng lẻ, sau đó áp dụng giá trị cao nhất.

Đây là phương pháp tự động tính toán phổ biến và dễ sử dụng nhất, được áp dụng rộng rãi và thực hiện tương đối không phức tạp. Tuy nhiên, điều quan trọng là phải hiểu những hạn chế của phương pháp này:

*Not all workloads can scale horizontally* Đối với các ứng dụng không thể chia sẻ tải giữa các phiên bản riêng biệt, việc mở rộng quy mô theo chiều ngang là vô ích. Điều này đúng với một số khối lượng công việc có trạng thái và các ứng dụng do người lãnh đạo bầu chọn. Đối với những trường hợp sử dụng này, bạn có thể xem xét tính năng tự động chia tỷ lệ theo chiều dọc của Pod.

*Kích thước cụm sẽ hạn chế tỷ lệ* Khi một ứng dụng mở rộng quy mô, nó có thể hết dung lượng sẵn có trong các nút công việc của một cụm. Điều này có thể được giải quyết bằng cách cung cấp trước đủ dung lượng, sử dụng cảnh báo để nhắc người vận hành nền tảng của bạn thêm dung lượng theo cách thủ công hoặc bằng cách sử dụng tính năng tự động thay đổi quy mô cụm, được thảo luận trong phần khác của chương này.

*CPU và bộ nhớ có thể không phải là thước đo phù hợp để sử dụng cho các quyết định mở rộng quy mô* Nếu khối lượng công việc của bạn hiển thị một thước đo tùy chỉnh giúp xác định rõ hơn nhu cầu mở rộng quy mô thì bạn có thể sử dụng thước đo đó. Chúng tôi sẽ đề cập đến trường hợp sử dụng đó sau trong chương này.

Tránh tự động điều chỉnh quy mô khối lượng công việc của bạn dựa trên số liệu không phải lúc nào cũng thay đổi tương ứng với tải đặt trên ứng dụng. Số liệu tự động tính toán phổ biến nhất là CPU. Tuy nhiên, nếu CPU của một khối lượng công việc cụ thể không thay đổi đáng kể khi tải được thêm vào và thay vào đó tiêu thụ bộ nhớ theo tỷ lệ trực tiếp hơn với tải tăng lên thì không sử dụng CPU.  Một ví dụ ít rõ ràng hơn là nếu khối lượng công việc tiêu thụ thêm CPU khi khởi động. Trong quá trình hoạt động bình thường, CPU có thể là một yếu tố kích hoạt hoàn toàn hữu ích cho việc tự động điều chỉnh quy mô.  Tuy nhiên, mức tăng đột biến của CPU khởi động sẽ được HPA hiểu là yếu tố kích hoạt sự kiện mở rộng quy mô ngay cả khi lưu lượng truy cập không gây ra mức tăng đột biến. Có nhiều cách để giảm thiểu điều này bằng cờ kube-controller-manager, chẳng hạn như `--horizontal-pod-autoscaler-cpu-` `initialization-period`, sẽ cung cấp thời gian gia hạn khởi động hoặc `--horizontal-pod-autoscaler-sync-period`, cho phép bạn tăng thời gian giữa các lần đánh giá mở rộng. Nhưng lưu ý rằng những cờ này được đặt trên trình quản lý bộ điều khiển kube. Những điều này sẽ ảnh hưởng đến tất cả HPA trên toàn bộ cụm, điều này sẽ ảnh hưởng đến khối lượng công việc *không* có mức tiêu thụ CPU khởi động cao. Cuối cùng, bạn có thể giảm khả năng phản hồi của HPA đối với khối lượng công việc trên toàn cụm.  Nếu bạn nhận thấy nhóm của mình đang áp dụng các giải pháp để khiến mức tiêu thụ CPU hoạt động như một yếu tố kích hoạt nhu cầu tự động điều chỉnh quy mô của bạn, hãy cân nhắc sử dụng số liệu tùy chỉnh mang tính đại diện hơn. Chẳng hạn, có lẽ số lượng yêu cầu HTTP nhận được sẽ là thước đo tốt hơn.

**Workload Autoscaling** **|** **383**

Điều đó kết thúc Bộ chia tỷ lệ tự động của Pod ngang.  Tiếp theo, chúng ta sẽ xem xét một hình thức tự động tính toán khác có sẵn trong Kubernetes: tự động tính toán theo chiều dọc Pod.

### Bộ chia tỷ lệ tự động nhóm dọc

Vì những lý do được đề cập trước đó trong “Các loại chia tỷ lệ” ở trang 378, khối lượng công việc chia tỷ lệ theo chiều dọc là một yêu cầu ít phổ biến hơn.  Hơn nữa, việc tự động hóa quy mô theo chiều dọc phức tạp hơn khi triển khai trong Kubernetes.  Mặc dù HPA được bao gồm trong Kubernetes lõi, nhưng VPA cần được triển khai bằng cách triển khai ba thành phần bộ điều khiển riêng biệt bên cạnh Máy chủ số liệu.  Vì những lý do này, Bộ chia tỷ lệ tự động theo chiều dọc (VPA) ít được sử dụng hơn HPA. VPA bao gồm ba thành phần riêng biệt:

*Người giới thiệu* Xác định các giá trị yêu cầu CPU và/hoặc bộ nhớ tối ưu dựa trên mức sử dụng trong tài nguyên PodMetrics cho Pod được đề cập.

*plugin tuyển sinh* Thay đổi các yêu cầu và giới hạn tài nguyên trên các Pod mới khi chúng được tạo dựa trên đề xuất của người giới thiệu.

*Người cập nhật* Loại bỏ các Pod để chúng có thể cập nhật các giá trị được áp dụng bởi plug-in tuyển sinh.

Hình 13-2 minh họa sự tương tác của các thành phần với VPA.

![Hình](/img/p406-101.jpg)

*Hình 13-2. Tự động chia tỷ lệ theo chiều dọc Pod.*

Trạng thái mong muốn cho VPA được khai báo trong tài nguyên VerticalPodAutoscaler như được minh họa trong Ví dụ 13-2.

*Ví dụ 13-2. Tài nguyên Pod và tài nguyên VerticalPodAutoscaler định cấu hình tự* *động chia tỷ lệ theo chiều dọc*

```
apiVersion: v1
kind: Pod
metadata:
  name: sample
spec:
  containers:
  - name: sample
    image: sample-image:1.0
    resources:
      requests:
        cpu: 100m
        memory: 50Mi
      limits:
        cpu: 100m
        memory: 50Mi
---
apiVersion: "autoscaling.k8s.io/v1beta2"
kind: VerticalPodAutoscaler
metadata:
  name: sample
spec:
  targetRef:
    apiVersion: "v1"
    kind: Pod
    name: sample
  resourcePolicy:
    containerPolicies:
      - containerName: '*'
        minAllowed:
          cpu: 100m
          memory: 50Mi
        maxAllowed:
          cpu: 1
          memory: 500Mi
        controlledResources: ["cpu", "memory"]
  updatePolicy:
    updateMode: Recreate
```

VPA sẽ duy trì tỷ lệ yêu cầu:giới hạn khi cập nhật giá trị.  Trong ví dụ về QOS được đảm bảo này, mọi thay đổi đối với yêu cầu sẽ dẫn đến thay đổi giống hệt về giới hạn.

Chính sách mở rộng quy mô này sẽ áp dụng cho mọi vùng chứa—chỉ một vùng chứa trong ví dụ này.

**Workload Autoscaling** **|** **385**

Yêu cầu tài nguyên sẽ không được đặt dưới các giá trị này.

Yêu cầu tài nguyên sẽ không được đặt trên các giá trị này.

Chỉ định các tài nguyên đang được tự động chia tỷ lệ.

Có ba `updateMode` lựa chọn.  Chế độ `Recreate` sẽ kích hoạt tính năng tự động điều chỉnh tỷ lệ. Chế độ `Initial` sẽ áp dụng kiểm soát tiếp nhận để đặt giá trị tài nguyên khi được tạo nhưng sẽ không bao giờ loại bỏ bất kỳ Pod nào.  Chế độ `Off` sẽ đề xuất các giá trị tài nguyên nhưng không bao giờ tự động thay đổi chúng.

Chúng tôi rất hiếm khi thấy VPA ở chế độ `Recreate` đầy đủ trên thực địa. Tuy nhiên, sử dụng nó ở chế độ `Off` cũng có thể có giá trị.  Mặc dù việc kiểm tra tải toàn diện và lập hồ sơ ứng dụng được khuyến khích và ưu tiên trước khi chúng đi vào sản xuất nhưng điều đó không phải lúc nào cũng thực tế.  Trong môi trường doanh nghiệp có thời hạn, khối lượng công việc thường được triển khai vào sản xuất trước khi hiểu rõ về mức tiêu thụ tài nguyên. Điều này thường dẫn đến yêu cầu quá cao về tài nguyên như một biện pháp an toàn, thường dẫn đến việc sử dụng cơ sở hạ tầng kém.  Trong những trường hợp này, VPA có thể được sử dụng để đề xuất các giá trị sau đó được các kỹ sư đánh giá và cập nhật thủ công sau khi áp dụng tải sản xuất. Điều này giúp họ yên tâm rằng khối lượng công việc sẽ không bị loại bỏ vào thời điểm sử dụng cao điểm, điều này đặc biệt quan trọng nếu ứng dụng chưa tắt một cách nhẹ nhàng. Tuy nhiên, do VPA khuyến nghị các giá trị nên nó giúp tiết kiệm một số công sức trong việc xem xét các số liệu sử dụng tài nguyên và xác định các giá trị tối ưu. Trong trường hợp sử dụng này, nó không phải là một công cụ chia tỷ lệ tự động mà là một công cụ hỗ trợ điều chỉnh tài nguyên.

Để nhận đề xuất từ VPA ở chế độ `Off`, hãy chạy `kubectl describe vpa <vpa` `name>`. Bạn sẽ nhận được kết quả tương tự như Ví dụ 13-3 trong phần `Status`.

*Ví dụ 13-3. Đề xuất về Trình chia tỷ lệ tự động của Pod dọc*

```
  Recommendation:
    Container Recommendations:
      Container Name:  coredns
      Lower Bound:
        Cpu:     25m
        Memory:  262144k
      Target:
        Cpu:     25m
        Memory:  262144k
      Uncapped Target:
        Cpu:     25m
        Memory:  262144k
      Upper Bound:
        Cpu:     427m
        Memory:  916943343
```

Nó sẽ cung cấp các khuyến nghị cho từng container. Sử dụng giá trị `Target` làm khuyến nghị cơ bản cho các yêu cầu CPU và bộ nhớ.

**Tự động điều chỉnh tỷ lệ bằng số liệu tùy chỉnh** Nếu mức tiêu thụ CPU và bộ nhớ không phải là số liệu tốt để mở rộng quy mô một khối lượng công việc cụ thể, thì bạn có thể tận dụng các số liệu tùy chỉnh để thay thế.  Chúng ta vẫn có thể sử dụng các công cụ như HPA.  Tuy nhiên, chúng tôi sẽ thay đổi nguồn số liệu được sử dụng để kích hoạt tính năng tự động chia tỷ lệ.  Bước đầu tiên là hiển thị các số liệu tùy chỉnh thích hợp từ ứng dụng của bạn. Chương 14 đề cập đến cách thực hiện việc này. Tiếp theo, bạn sẽ cần hiển thị các số liệu tùy chỉnh cho bộ chia tỷ lệ tự động. Điều này sẽ yêu cầu một máy chủ số liệu tùy chỉnh sẽ được sử dụng thay vì Máy chủ số liệu Kubernetes mà chúng ta đã xem xét trước đó.  Một số nhà cung cấp, chẳng hạn như Datadog, cung cấp hệ thống để thực hiện việc này trong Kubernetes.  Bạn cũng có thể làm điều đó với Prometheus, giả sử bạn có máy chủ Prometheus đang thu thập và lưu trữ các số liệu tùy chỉnh của ứng dụng, được đề cập trong Chương 10. Trong trường hợp này, chúng ta có thể sử dụng Bộ điều hợp Prometheus để phân phát các số liệu tùy chỉnh. Bộ điều hợp Prometheus sẽ truy xuất các số liệu tùy chỉnh từ API HTTP của Prometheus và hiển thị chúng thông qua API Kubernetes.  Giống như Máy chủ số liệu, Bộ điều hợp Prometheus sử dụng tập hợp API Kubernetes để hướng dẫn Kubernetes yêu cầu proxy cho các API số liệu tới Bộ điều hợp Prometheus. Trên thực tế, ngoài API số liệu tùy chỉnh, Bộ điều hợp Prometheus còn triển khai API số liệu tài nguyên cho phép bạn thay thế hoàn toàn chức năng của Máy chủ số liệu bằng Bộ điều hợp Prometheus.  Ngoài ra, nó triển khai API số liệu bên ngoài mang đến cơ hội mở rộng quy mô ứng dụng dựa trên các số liệu bên ngoài cụm.

Khi tận dụng các số liệu tùy chỉnh để tự động điều chỉnh theo chiều ngang, Prometheus sẽ loại bỏ các số liệu đó khỏi ứng dụng của bạn.  Bộ điều hợp Prometheus lấy các số liệu đó từ Prometheus và hiển thị chúng thông qua máy chủ API Kubernetes. HPA truy vấn các số liệu đó và chia tỷ lệ ứng dụng của bạn cho phù hợp, như trong Hình 13-3. Mặc dù việc tận dụng các số liệu tùy chỉnh theo cách này sẽ làm tăng thêm độ phức tạp, nhưng nếu bạn đã hiển thị các số liệu hữu ích từ khối lượng công việc của mình và sử dụng Prometheus để giám sát chúng thì việc thay thế Máy chủ số liệu bằng Bộ điều hợp Prometheus không phải là một bước nhảy vọt.  Và các cơ hội tự động mở rộng quy mô bổ sung mà nó mở ra khiến nó rất đáng được xem xét.

**Workload Autoscaling** **|** **387**

![Hình](/img/p410-102.jpg)

*Hình 13-3. Tự động chia tỷ lệ Pod theo chiều ngang với các chỉ số tùy chỉnh.*

### Bộ chia tỷ lệ tự động theo cụm

Bộ chia tỷ lệ tự động theo tỷ lệ cụm (CPA) là một công cụ tự động chia tỷ lệ khối lượng công việc theo chiều ngang giúp chia tỷ lệ các bản sao dựa trên số lượng nút (hoặc một tập hợp con các nút) trong cụm. Vì vậy, không giống như HPA, nó không dựa vào bất kỳ API số liệu nào.  Do đó, nó không phụ thuộc vào Máy chủ số liệu hoặc Bộ điều hợp Prometheus. Ngoài ra, nó không được cấu hình bằng tài nguyên Kubernetes mà sử dụng cờ để định cấu hình khối lượng công việc mục tiêu và ConfigMap để cấu hình mở rộng.  Hình 13-4 minh họa mô hình hoạt động đơn giản hơn nhiều của CPA.

![Hình](/img/p410-103.jpg)

*Hình 13-4. Tự động chia tỷ lệ theo cụm.*

CPA có trường hợp sử dụng hẹp hơn. Khối lượng công việc cần mở rộng quy mô theo cụm thường được giới hạn ở các dịch vụ nền tảng. Khi xem xét CPA, hãy đánh giá xem HPA có cung cấp giải pháp tốt hơn hay không, đặc biệt nếu bạn đang tận dụng HPA cho các khối lượng công việc khác. Nếu bạn đang sử dụng HPA, bạn sẽ triển khai Máy chủ số liệu hoặc Bộ điều hợp Prometheus để triển khai các API số liệu cần thiết.  Vì vậy, việc triển khai một bộ chia tỷ lệ tự động khác và chi phí bảo trì đi kèm với nó có thể không phải là lựa chọn tốt nhất. Ngoài ra, trong một cụm nơi HPA *chưa* được sử dụng và CPA cung cấp chức năng bạn cần, nó trở nên hấp dẫn hơn nhờ mô hình hoạt động đơn giản.

Có hai phương pháp chia tỷ lệ được CPA sử dụng:

- Phương pháp tuyến tính chia tỷ lệ ứng dụng của bạn theo tỷ lệ trực tiếp với số lượng nút hoặc lõi trong cụm.
- Phương pháp bậc thang sử dụng hàm bước để xác định tỷ lệ các nút:bản sao và/hoặc lõi:bản sao.

Chúng tôi đã thấy CPA được sử dụng thành công cho các dịch vụ như cụm DNS trong đó các cụm được phép mở rộng quy mô tới hàng trăm nút công nhân. Trong những trường hợp như thế này, lưu lượng và nhu cầu dịch vụ tại 5 nút sẽ khác biệt đáng kể so với ở 300 nút, vì vậy phương pháp này có thể khá hữu ích.

## Custom Autoscaling

Về chủ đề tự động điều chỉnh khối lượng công việc, cho đến nay chúng ta đã thảo luận về một số công cụ cụ thể có sẵn trong cộng đồng: HPA, VPA và CPA cùng với Máy chủ số liệu và Bộ điều hợp Prometheus. Tuy nhiên, việc tự động điều chỉnh khối lượng công việc của bạn không bị giới hạn ở bộ công cụ này.  Bất kỳ phương pháp tự động nào bạn có thể sử dụng để triển khai hành vi mở rộng quy mô mà bạn yêu cầu đều thuộc cùng loại. Ví dụ: nếu bạn biết ngày và giờ lưu lượng truy cập tăng lên cho ứng dụng của mình, bạn có thể triển khai một cái gì đó đơn giản như Kubernetes CronJob để cập nhật số lượng bản sao trên Triển khai có liên quan. Trên thực tế, nếu bạn có thể tận dụng một phương pháp đơn giản, dễ hiểu như thế này, hãy hướng tới giải pháp đơn giản hơn. Một hệ thống có ít bộ phận chuyển động hơn sẽ ít có khả năng tạo ra những kết quả không mong đợi.

Phần này tóm tắt các phương pháp tự động điều chỉnh quy mô khối lượng công việc. Chúng tôi đã xem xét một số cách để tiếp cận vấn đề này bằng cách sử dụng Kubernetes cốt lõi, các thành phần tiện ích bổ sung do cộng đồng phát triển và các giải pháp tùy chỉnh. Tiếp theo, chúng ta sẽ xem xét việc tự động thay đổi quy mô nền tảng lưu trữ các khối lượng công việc này: chính cụm Kubernetes.

### Tự động chia tỷ lệ cụm

Kubernetes Cluster Autoscaler (CA) cung cấp giải pháp tự động để mở rộng quy mô theo chiều ngang của các nút công nhân trong cụm của bạn. Nó cung cấp giải pháp cho một trong những hạn chế của HPA và có thể giảm bớt công sức đáng kể liên quan đến quản lý năng lực và chi phí cho cơ sở hạ tầng Kubernetes của bạn.

Khi các nhóm nền tảng áp dụng nền tảng dựa trên Kubernetes của bạn, bạn sẽ cần quản lý năng lực của cụm khi những đối tượng thuê mới được đưa vào.  Đây có thể là một quá trình xem xét thủ công, thường xuyên.  Nó cũng có thể được điều khiển theo cảnh báo, theo đó bạn sử dụng các quy tắc cảnh báo về số liệu sử dụng để thông báo cho bạn về các tình huống cần thêm hoặc xóa nhân viên. Hoặc

**Cluster Autoscaling** **|** **389** bạn hoàn toàn có thể tự động hóa hoạt động sao cho bạn có thể chỉ cần thêm và xóa đối tượng thuê và để CA quản lý việc mở rộng quy mô cụm cho phù hợp.

Hơn nữa, nếu bạn đang tận dụng khả năng tự động thay đổi quy mô khối lượng công việc với mức tiêu thụ tài nguyên biến động đáng kể thì câu chuyện về CA càng trở nên hấp dẫn hơn. Khi tải tăng lên trên khối lượng công việc do HPA quản lý, số lượng bản sao của nó sẽ tăng lên.  Nếu bạn hết tài nguyên điện toán trong cụm của mình, một số Pod sẽ không được lên lịch và vẫn ở trạng thái `Pending`. CA tìm kiếm điều kiện chính xác này, tính toán số lượng nút cần thiết để đáp ứng sự thiếu hụt và thêm các nút mới vào cụm của bạn.  Sơ đồ trong Hình 13-5 cho thấy cụm được chia tỷ lệ để phù hợp với ứng dụng chia tỷ lệ theo chiều ngang.

![Hình](/img/p412-104.jpg)

*Hình 13-5. C Lustre Autoscaler mở rộng quy mô các nút để đáp ứng với quy mô bản sao Podra ngoài.*

Mặt khác, khi tải giảm và HPA tăng quy mô trong Pod cho một ứng dụng, CA sẽ tìm kiếm các nút chưa được sử dụng đúng mức trong một thời gian dài. Nếu các Pod trên các nút không được sử dụng đúng mức có thể được lên lịch lại cho các nút khác trong cụm thì CA sẽ hủy cấp phép các nút không được sử dụng đúng mức để mở rộng quy mô cụm. Một điều cần lưu ý khi bạn gọi tính năng quản lý động các nút công nhân này là nó chắc chắn sẽ xáo trộn việc phân phối Pod trên các nút của bạn. Bộ lập lịch Kubernetes thường sẽ trải đều các Pod xung quanh nút công nhân của bạn khi chúng được tạo lần đầu tiên. Tuy nhiên, khi một Pod đang chạy, quyết định lên lịch xác định nhà của nó sẽ không được đánh giá lại trừ khi nó bị trục xuất. Vì vậy, khi một ứng dụng cụ thể mở rộng theo chiều ngang rồi quay trở lại, bạn có thể kết thúc với Pods trải đều trên các nút công nhân của bạn. Trong một số trường hợp, bạn có thể có nhiều bản sao cho một Triển khai được nhóm chỉ trên một vài nút. Nếu điều này gây ra mối đe dọa đối với khả năng chịu lỗi nút của khối lượng công việc, bạn có thể sử dụng bộ hủy lịch trình Kubernetes để loại bỏ chúng theo các chính sách khác nhau. Sau khi bị đuổi, các Pod sẽ được lên lịch lại. Điều này sẽ giúp cân bằng lại sự phân phối của chúng trên các nút.  Chúng tôi chưa tìm thấy nhiều trường hợp có nhu cầu thực sự thuyết phục để thực hiện việc này, nhưng đó là một lựa chọn có sẵn. Như bạn có thể tưởng tượng, có những mối lo ngại về quản lý cơ sở hạ tầng cần lập kế hoạch nếu bạn đang cân nhắc việc tự động thay đổi quy mô cụm. Trước tiên, bạn sẽ cần sử dụng một trong những nhà cung cấp đám mây được hỗ trợ được ghi lại trong kho lưu trữ dự án. Tiếp theo bạn sẽ phải cấp quyền cho CA tạo và hủy máy cho bạn. Những mối lo ngại về quản lý cơ sở hạ tầng này sẽ thay đổi phần nào nếu bạn sử dụng CA với dự án API cụm.  API cụm sử dụng toán tử Kubernetes riêng để quản lý cơ sở hạ tầng cụm. Trong trường hợp này, thay vì kết nối trực tiếp với nhà cung cấp đám mây để thêm và xóa các nút công nhân, CA sẽ chuyển hoạt động này sang API cụm. CA chỉ cần cập nhật các bản sao trong tài nguyên `MachineDeployment`, được điều chỉnh bởi các bộ điều khiển API cụm.  Điều này loại bỏ nhu cầu sử dụng nhà cung cấp đám mây tương thích với CA (tuy nhiên, bạn *sẽ* cần kiểm tra xem có nhà cung cấp API cụm cho nhà cung cấp đám mây của mình hay không).  Vấn đề về quyền cũng được giảm tải cho các thành phần API cụm. Đây là một mô hình tốt hơn về nhiều mặt. Tuy nhiên, API cụm thường được triển khai bằng cách sử dụng các cụm quản lý.  Điều này giới thiệu các phần phụ thuộc bên ngoài để tự động điều chỉnh quy mô cụm cần được xem xét. Chủ đề này được đề cập sâu hơn trong “Cụm quản lý” ở trang 33. Hành vi mở rộng quy mô của CA có thể cấu hình được.  CA được định cấu hình bằng cách sử dụng các cờ được ghi lại trong Câu hỏi thường gặp của dự án trên GitHub. Ví dụ 13-4 trình bày bản kê khai Triển khai CA cho AWS và bao gồm các ví dụ về cách đặt một số cờ phổ biến.

*Ví dụ 13-4. Bản kê khai triển khai CA nhắm mục tiêu nhóm tự động thay đổi quy mô* *Dịch vụ web của Amazon*

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aws-cluster-autoscaler
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: "aws-cluster-autoscaler"
  template:
    metadata:
      labels:
        app.kubernetes.io/name: "aws-cluster-autoscaler"
    spec:
```

**Cluster Autoscaling** **|** **391**

```
      containers:
        - name: aws-cluster-autoscaler
          image: "us.gcr.io/k8s-artifacts-prod/autoscaling/cluster-autoscaler:v1.18"
          command:
            - ./cluster-autoscaler
            - --cloud-provider=aws
            - --namespace=kube-system
            - --nodes=1:10:worker-auto-scaling-group
            - --logtostderr=true
            - --stderrthreshold=info
            - --v=4
          env:
            - name: AWS_REGION
              value: "us-east-2"
          livenessProbe:
            httpGet:
              path: /health-check
              port: 8085
          ports:
            - containerPort: 8085
```

Định cấu hình nhà cung cấp đám mây được hỗ trợ; AWS trong trường hợp này.

Cờ này định cấu hình CA để cập nhật nhóm tự động thay đổi quy mô AWS có tên `worker-` `auto-scaling-group`. Nó cho phép CA mở rộng số lượng máy trong nhóm này từ 1 đến 10.

Tự động chia tỷ lệ theo cụm có thể cực kỳ hữu ích. Nó mở ra một trong những lợi ích hấp dẫn được cung cấp bởi cơ sở hạ tầng gốc đám mây. Tuy nhiên, nó giới thiệu sự phức tạp không cần thiết. Đảm bảo bạn tải thử nghiệm và hiểu rõ cách hệ thống sẽ hoạt động trước khi bạn dựa vào nó để quản lý một cách tự động việc mở rộng quy mô của các nền tảng quan trọng trong kinh doanh trong sản xuất. Một điều quan trọng cần cân nhắc là phải hiểu rõ các giới hạn trên mà bạn sẽ đạt được với cụm của mình.  Nếu nền tảng của bạn có dung lượng khối lượng công việc đáng kể và bạn cho phép cụm của mình mở rộng đến hàng trăm nút, hãy hiểu nó sẽ mở rộng đến đâu trước khi các thành phần của nền tảng bắt đầu gây ra tắc nghẽn. Bạn có thể tìm thêm thảo luận xung quanh việc định cỡ cụm trong Chương 2.

Một điều cần cân nhắc khác với tính năng tự động thay đổi quy mô cụm là tốc độ mà các cụm của bạn sẽ mở rộng quy mô khi có nhu cầu. Đây là lúc việc cung cấp quá mức có thể hữu ích.

### Cung cấp quá mức cho cụm

Điều quan trọng cần nhớ là Trình chia tỷ lệ tự động theo cụm sẽ phản hồi các nhóm `Pending` không thể lên lịch do không đủ tài nguyên điện toán trong cụm. Vì vậy, tại thời điểm CA thực hiện hành động để mở rộng quy mô các nút cụm, cụm của bạn đã đầy. Điều này có nghĩa là, nếu không được quản lý đúng cách, khối lượng công việc mở rộng quy mô của bạn có thể bị thiếu công suất trong thời gian cần thiết để các nút mới có sẵn để lập lịch. Đây là nơi mà nhà cung cấp quá mức theo cụm có thể trợ giúp. Trước tiên, điều quan trọng là phải hiểu mất bao lâu để các nút mới hoạt động, tham gia cụm và sẵn sàng chấp nhận khối lượng công việc.  Khi hiểu được điều này, bạn có thể đưa ra giải pháp tốt nhất cho tình huống của mình:

- Đặt mức sử dụng mục tiêu trong HPA của bạn ở mức đủ thấp để khối lượng công việc của bạn được điều chỉnh hợp lý trước khi ứng dụng đạt hết công suất.  Điều này có thể cung cấp bộ đệm cho phép có thời gian để cung cấp các nút. Nó làm giảm nhu cầu cung cấp quá mức cho cụm, nhưng nếu bạn cần tính đến sự gia tăng tải đột ngột, bạn có thể cần phải đặt mức sử dụng mục tiêu đó quá thấp để đề phòng tình trạng thiếu năng lực. Điều này dẫn đến tình huống trong đó bạn thường xuyên cung cấp quá mức công suất khối lượng công việc để giải quyết các sự kiện hiếm gặp.
- Một giải pháp khác là sử dụng dự phòng quá mức theo cụm.  Với phương pháp này, bạn đặt các nút trống ở chế độ chờ để cung cấp bộ đệm cho khối lượng công việc đang tăng quy mô. Điều này sẽ làm giảm nhu cầu đặt mục tiêu sử dụng HPA ở mức thấp giả tạo để chuẩn bị cho các sự kiện có tải trọng cao.

cụm er việc cung cấp quá mức hoạt động bằng cách triển khai các Pod thực hiện theo saung:

- Yêu cầu đủ tài nguyên để dự trữ hầu như tất cả tài nguyên cho một nút
- Không tiêu thụ tài nguyên thực tế
- Sử dụng lớp ưu tiên khiến chúng bị đuổi ngay khi bất kỳ Pod nào khác cần đến

Với các yêu cầu tài nguyên trên Pod cung cấp vượt mức được đặt để dự trữ toàn bộ nút, khi đó bạn có thể điều chỉnh số lượng nút dự phòng với số lượng bản sao trên Triển khai cung cấp quá mức.  Việc cung cấp quá mức cho một sự kiện hoặc chiến dịch tiếp thị cụ thể có thể đạt được bằng cách đơn giản là tăng số lượng bản sao khi Triển khai nhà cung cấp quá mức.

Hình 13-6 minh họa điều này trông như thế nào.  Hình minh họa này chỉ hiển thị một bản sao Pod duy nhất nhưng có thể nhiều như bạn cần để cung cấp vùng đệm thích hợp cho các sự kiện mở rộng quy mô.

**Cluster Autoscaling** **|** **393**

![Hình](/img/p416-105.jpg)

*Hình 13-6. Cung cấp quá mức cụm.*

Nút do Pod cung cấp quá mức chiếm giữ hiện đang ở chế độ chờ bất cứ khi nào một Pod khác trong cụm cần đến nó. Bạn có thể thực hiện điều này bằng cách tạo một lớp ưu tiên với `value: -1` và sau đó áp dụng điều này cho Triển khai cung cấp quá mức. Điều này sẽ làm cho tất cả các khối lượng công việc khác có mức độ ưu tiên cao hơn theo mặc định. Nếu một Pod từ khối lượng công việc khác cần tài nguyên, thì Pod cung cấp quá mức sẽ bị loại bỏ ngay lập tức, nhường chỗ cho khối lượng công việc mở rộng quy mô. Pod cung cấp quá mức sẽ chuyển sang trạng thái `Pending`, trạng thái này sẽ kích hoạt Bộ chia tỷ lệ tự động cụm cung cấp một nút mới để ở chế độ chờ, như trong Hình 13-7.

![Hình](/img/p416-106.jpg)

*Hình 13-7. Mở rộng quy mô bằng cách cung cấp quá mức theo cụm.*

Với Cluster Autoscaler và cluster-overprovisioner, bạn có các cơ chế hiệu quả để mở rộng quy mô các cụm Kubernetes theo chiều ngang, điều này rất phù hợp với khối lượng công việc mở rộng theo chiều ngang. Chúng tôi chưa đề cập đến các cụm chia tỷ lệ theo chiều dọc ở đây vì chúng tôi chưa tìm thấy cách sử dụng cụm này mà không thể giải quyết bằng cách chia tỷ lệ theo chiều ngang. **Tóm tắt** Nếu bạn có các ứng dụng có những thay đổi đáng kể về yêu cầu dung lượng, hãy nghiêng về việc sử dụng tỷ lệ theo chiều ngang, nếu có thể.  Phát triển các ứng dụng mà bạn sẽ tự động điều chỉnh tỷ lệ để hoạt động tốt khi bị dừng và khởi động thường xuyên, đồng thời hiển thị các số liệu tùy chỉnh nếu CPU hoặc bộ nhớ không phải là số liệu tốt để kích hoạt mở rộng quy mô. Kiểm tra tính năng tự động điều chỉnh quy mô của bạn để đảm bảo nó hoạt động như bạn mong đợi nhằm tối ưu hóa hiệu quả và trải nghiệm của người dùng cuối. Nếu khối lượng công việc của bạn sẽ vượt quá khả năng của cụm, hãy cân nhắc việc tự động thay đổi quy mô của cụm đó.  Và nếu các sự kiện mở rộng quy mô của bạn đặc biệt quan trọng, hãy cân nhắc đặt các nút ở chế độ chờ với nhà cung cấp vượt mức cụm.

